// Records the SHA-256 of forward-test/PREREGISTRATION.md on Solana in a memo signed by the attester,
// so anyone can check the rules were fixed before the results. Run once, after the file is committed.
// Env: ATTESTER_KEYPAIR or ATTESTER_KEYPAIR_FILE, SOLANA_NETWORK (devnet|mainnet, default devnet), optional SOLANA_RPC_URL.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  AccountRole,
  address,
  appendTransactionMessageInstructions,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createTransactionMessage,
  getSignatureFromTransaction,
  pipe,
  sendAndConfirmTransactionFactory,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
} from "@solana/kit";
import { RPC_URLS } from "../lib/onchain";
import type { FtRecord } from "../lib/forwardtest";

const FILE = "forward-test/PREREGISTRATION.md";
const OUT = "forward-test/prereg-record.json";
const MEMO_PROGRAM = address("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

async function main() {
  if (existsSync(OUT)) throw new Error(`${OUT} exists: the pre-registration is already recorded`);
  // Hash the committed bytes, which are what GitHub serves, and refuse if the working copy differs.
  const committed = execFileSync("git", ["show", `HEAD:${FILE}`]);
  if (!committed.equals(readFileSync(FILE))) throw new Error(`${FILE} differs from the committed version; commit it first`);
  const sha256 = createHash("sha256").update(committed).digest("hex");

  const network = (process.env.SOLANA_NETWORK === "mainnet" ? "mainnet" : "devnet") as "devnet" | "mainnet";
  const rpcUrl = process.env.SOLANA_RPC_URL || RPC_URLS[network];
  const rpc = createSolanaRpc(rpcUrl);
  const rpcSubscriptions = createSolanaRpcSubscriptions(rpcUrl.replace(/^http/, "ws"));
  const raw = process.env.ATTESTER_KEYPAIR || (process.env.ATTESTER_KEYPAIR_FILE ? readFileSync(process.env.ATTESTER_KEYPAIR_FILE, "utf8") : "");
  if (!raw) throw new Error("Set ATTESTER_KEYPAIR or ATTESTER_KEYPAIR_FILE");
  const signer = await createKeyPairSignerFromBytes(new Uint8Array(JSON.parse(raw)));

  const memo = `Ghost Index forward test pre-registration | ${FILE} | sha256 ${sha256}`;
  const { value: blockhash } = await rpc.getLatestBlockhash().send();
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayerSigner(signer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
    (m) =>
      appendTransactionMessageInstructions(
        [
          {
            programAddress: MEMO_PROGRAM,
            accounts: [{ address: signer.address, role: AccountRole.READONLY_SIGNER, signer }],
            data: new TextEncoder().encode(memo),
          },
        ],
        m,
      ),
  );
  const tx = await signTransactionMessageWithSigners(message);
  await sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions })(tx as Parameters<ReturnType<typeof sendAndConfirmTransactionFactory>>[0], {
    commitment: "confirmed",
  });
  const record: FtRecord = {
    file: FILE,
    sha256,
    memo,
    network,
    signer: signer.address,
    signature: getSignatureFromTransaction(tx),
    recordedAt: new Date().toISOString(),
  };
  writeFileSync(OUT, JSON.stringify(record, null, 2) + "\n");
  console.log(`recorded on ${network}: ${record.signature}\nsha256 ${sha256}`);
}
