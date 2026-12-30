"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

export function AppShell({ children }: { children: ReactNode }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="wrap">
      <header className="topbar">
        <Link href="/gallery" className="brand">
          {lang === "zh" ? "侧厅" : "Wing Gallery"}
        </Link>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setLang(lang === "zh" ? "en" : "zh")} aria-label={t.language}>
            {lang === "zh" ? "EN" : "中文"}
          </button>
          <Link href="/settings" className="btn btn-ghost btn-sm">
            {t.settings}
          </Link>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
