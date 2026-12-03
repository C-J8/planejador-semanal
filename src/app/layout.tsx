import type { Metadata } from "next";
import Link from "next/link";
import { Navigation } from "@/shared/components/navigation";
import "./globals.css";
import { AppShell } from "@/shared/components/app-shell";

export const metadata: Metadata = {
  title: "Planejador semanal",
  description: "Planejador visual de rotina",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <AppShell
          header={
            <header className="app-header">
              <div className="app-header-inner">
                <Link
                  className="app-brand"
                  href="/semana"
                  aria-label="Planner, ir para a semana"
                >
                  <span className="app-brand-mark" aria-hidden="true">
                    P
                  </span>
                  <span>
                    <strong>Planner</strong>
                  </span>
                </Link>
                <Navigation
                  showAcademia={Boolean(process.env.GYM_TRACKER_PATH?.trim())}
                />
              </div>
            </header>
          }
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
