import { Attribution } from "@/components/Attribution";
import { SiteHeader } from "@/components/SiteHeader";

// Every page except the landing shares the small header and the attribution footer.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
      <footer className="border-t border-white/10">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <Attribution />
        </div>
      </footer>
    </div>
  );
}
