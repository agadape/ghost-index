// Records the latest daily snapshot on Solana through the Solana Attestation Service.
// Env: ATTESTER_KEYPAIR (64-byte JSON array) or ATTESTER_KEYPAIR_FILE, SOLANA_NETWORK (devnet|mainnet, default devnet),
//      optional SOLANA_RPC_URL / SOLANA_WS_URL, AIRDROP=1 on devnet to top up the attester,
//      SNAPSHOT_DAY=YYYY-MM-DD to record an earlier day instead of the latest.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import {
  fetchMaybeCredential,
  fetchMaybeSchema,
  fetchSchema,
  findAttestationPda,
  findCredentialPda,
  findSchemaPda,
  getCreateAttestationInstruction,
  getCreateCredentialInstruction,
  getCreateSchemaInstruction,
  serializeAttestationData,
  SOLANA_ATTESTATION_SERVICE_PROGRAM_ADDRESS,
} from "@solana/attestation";
import {
  appendTransactionMessageInstructions,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createTransactionMessage,
  getProgramDerivedAddress,
  getSignatureFromTransaction,
  lamports,
  pipe,
  sendAndConfirmTransactionFactory,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
  type Instruction,
  type KeyPairSigner,
} from "@solana/kit";
import {
  CREDENTIAL_NAME,
  RPC_URLS,
  SCHEMA_DESCRIPTION,
  SCHEMA_FIELDS,
  SCHEMA_LAYOUT,
  SCHEMA_NAME,
  SCHEMA_VERSION,
  type AttestationRecord,
} from "../lib/onchain";
import type { Snapshot } from "../lib/ghost/snapshot";

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

async function main() {
  const network = (process.env.SOLANA_NETWORK === "mainnet" ? "mainnet" : "devnet") as "devnet" | "mainnet";
  const rpcUrl = process.env.SOLANA_RPC_URL || RPC_URLS[network];
  const wsUrl = process.env.SOLANA_WS_URL || rpcUrl.replace(/^http/, "ws");
  const rpc = createSolanaRpc(rpcUrl);
  const rpcSubscriptions = createSolanaRpcSubscriptions(wsUrl);
  const signer = await loadSigner();
  console.log(`network ${network} | attester ${signer.address}`);

  if (network === "devnet" && process.env.AIRDROP === "1") {
    const { value } = await rpc.getBalance(signer.address).send();
    if (value < BigInt(200_000_000)) {
      await rpc.requestAirdrop(signer.address, lamports(BigInt(1_000_000_000))).send();
      await new Promise((r) => setTimeout(r, 15_000));
    }
  }
  const { value: balance } = await rpc.getBalance(signer.address).send();
  console.log(`balance ${(Number(balance) / 1e9).toFixed(4)} SOL`);

  const send = async (instructions: Instruction[]) => {
    const { value: blockhash } = await rpc.getLatestBlockhash().send();
    const message = pipe(
      createTransactionMessage({ version: 0 }),
      (m) => setTransactionMessageFeePayerSigner(signer, m),
      (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
      (m) => appendTransactionMessageInstructions(instructions, m),
    );
    const tx = await signTransactionMessageWithSigners(message);
    await sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions })(tx as Parameters<ReturnType<typeof sendAndConfirmTransactionFactory>>[0], {
      commitment: "confirmed",
    });
    return getSignatureFromTransaction(tx);
  };

  const [credential] = await findCredentialPda({ authority: signer.address, name: CREDENTIAL_NAME });
  if (!(await fetchMaybeCredential(rpc, credential)).exists) {
    const sig = await send([
      getCreateCredentialInstruction({ payer: signer, credential, authority: signer, name: CREDENTIAL_NAME, signers: [signer.address] }),
    ]);
    console.log(`created credential ${credential} (${sig})`);
  }

  const [schema] = await findSchemaPda({ credential, name: SCHEMA_NAME, version: SCHEMA_VERSION });
  if (!(await fetchMaybeSchema(rpc, schema)).exists) {
    const sig = await send([
      getCreateSchemaInstruction({
        payer: signer,
        authority: signer,
        credential,
        schema,
        name: SCHEMA_NAME,
        description: SCHEMA_DESCRIPTION,
        fieldNames: SCHEMA_FIELDS,
        layout: SCHEMA_LAYOUT,
      }),
    ]);
    console.log(`created schema ${schema} (${sig})`);
  }

  const dailyDir = path.join(process.cwd(), "daily");
  // SNAPSHOT_DAY=YYYY-MM-DD records an earlier day's file, e.g. to backfill a network; default is the latest snapshot.
  const day = process.env.SNAPSHOT_DAY;
  if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("SNAPSHOT_DAY must be YYYY-MM-DD");
  const snap = JSON.parse(readFileSync(path.join(dailyDir, day ? `${day}.json` : "latest.json"), "utf8")) as Snapshot;
  const snapshotFile = `${snap.index.day}.json`;
  const fileBytes = readFileSync(path.join(dailyDir, snapshotFile));
  const sha = createHash("sha256").update(fileBytes).digest("hex");

  const records: AttestationRecord[] = existsSync(path.join(dailyDir, "attestations.json"))
    ? JSON.parse(readFileSync(path.join(dailyDir, "attestations.json"), "utf8"))
    : [];
  if (records.some((r) => r.snapshotSha256 === sha && r.network === network)) {
    console.log(`snapshot ${snapshotFile} (${sha.slice(0, 12)}…) is already recorded on ${network}`);
    return;
  }

  // The nonce is derived from the snapshot hash, so each distinct snapshot gets its own attestation account.
  const [nonce] = await getProgramDerivedAddress({
    programAddress: SOLANA_ATTESTATION_SERVICE_PROGRAM_ADDRESS,
    seeds: ["ghost-index", Buffer.from(sha, "hex").subarray(0, 32)],
  });
  const [attestation] = await findAttestationPda({ credential, schema, nonce });
  const schemaAccount = await fetchSchema(rpc, schema);
  const ghostIndexBps = Math.round(snap.index.ghostIndex * 10_000);
  const data = serializeAttestationData(schemaAccount.data, {
    day: snap.index.day,
    ghost_index_bps: ghostIndexBps,
    pools: snap.index.poolsScored,
    volume_usd: BigInt(Math.round(snap.index.volumeUsd)),
    circular_pools: snap.index.circularPools,
    method: `v${snap.methodVersion}`,
    snapshot_sha256: sha,
  });
  const signature = await send([
    getCreateAttestationInstruction({ payer: signer, authority: signer, credential, schema, attestation, nonce, data, expiry: 0 }),
  ]);
  console.log(`attested ${snapshotFile}: ${attestation} (${signature})`);

  records.push({
    day: snap.index.day,
    network,
    attestation,
    credential,
    schema,
    signature,
    snapshotFile,
    snapshotSha256: sha,
    ghostIndexBps,
    recordedAt: new Date().toISOString(),
  });
  writeFileSync(path.join(dailyDir, "attestations.json"), JSON.stringify(records, null, 1));
}

async function loadSigner(): Promise<KeyPairSigner> {
  const raw = process.env.ATTESTER_KEYPAIR || (process.env.ATTESTER_KEYPAIR_FILE ? readFileSync(process.env.ATTESTER_KEYPAIR_FILE, "utf8") : "");
  if (!raw) throw new Error("Set ATTESTER_KEYPAIR or ATTESTER_KEYPAIR_FILE");
  return createKeyPairSignerFromBytes(new Uint8Array(JSON.parse(raw)));
}
