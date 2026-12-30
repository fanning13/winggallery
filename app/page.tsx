"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";

export default function Landing() {
  const router = useRouter();
  const { t, lang, setLang } = useI18n();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    supabaseBrowser().auth.getUser().then(({ data }: { data: { user: unknown } }) => {
      if (data.user) router.replace("/gallery");
    });
  }, [router]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setState("sending");
    const { error } = await supabaseBrowser().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setState(error ? "error" : "sent");
  };

  return (
    <div className="wrap">
      <header className="topbar">
        <span className="brand">{lang === "zh" ? "侧厅" : "Wing Gallery"}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => setLang(lang === "zh" ? "en" : "zh")}>{lang === "zh" ? "EN" : "中文"}</button>
      </header>
      <main style={{ marginTop: "12vh", maxWidth: 640 }}>
        <h1 className="h1">{t.heroTitle}</h1>
        <p className="lede">{t.tagline}</p>
        {state === "sent" ? (
          <p className="body" role="status" style={{ marginTop: 40 }}>{t.checkEmail}</p>
        ) : (
          <form onSubmit={send} style={{ marginTop: 40 }}>
            <label htmlFor="email" className="label" style={{ display: "block", margin: "0 0 8px" }}>{t.emailLabel}</label>
            <div className="row">
              <input id="email" type="email" required autoComplete="email" className="field" style={{ flex: "1 1 260px" }} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              <button className="btn" disabled={state === "sending"}>{state === "sending" ? t.sending : t.sendLink}</button>
            </div>
            {state === "error" && <p className="error" role="alert">{t.loginError}</p>}
          </form>
        )}
      </main>
    </div>
  );
}
