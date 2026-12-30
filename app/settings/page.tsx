"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRequireUser } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

export default function Settings() {
  const user = useRequireUser();
  const router = useRouter();
  const { t, lang, setLang } = useI18n();
  const [fb, setFb] = useState("");
  const [fbDone, setFbDone] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [msg, setMsg] = useState("");

  const sendFeedback = async () => {
    if (!fb.trim()) return;
    const { error } = await supabaseBrowser().from("feedback").insert({ message: fb.trim(), page: "settings" });
    if (error) setMsg(t.saveError);
    else { setFb(""); setFbDone(true); }
  };

  const signOut = async () => {
    await supabaseBrowser().auth.signOut();
    router.replace("/");
  };

  const deleteAccount = async () => {
    const r = await fetch("/api/delete-account", { method: "POST" });
    if (!r.ok) { setMsg(t.saveError); return; }
    await supabaseBrowser().auth.signOut();
    alert(t.deleted);
    router.replace("/");
  };

  return (
    <AppShell>
      <h1 className="h1-sm">{t.settings}</h1>
      {user && <p className="muted" style={{ marginTop: 8 }}>{user.email}</p>}

      <h2 className="label">{t.language}</h2>
      <div className="seg" style={{ marginTop: 10 }} role="group">
        <button aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
        <button aria-pressed={lang === "zh"} onClick={() => setLang("zh")}>中文</button>
      </div>

      <h2 className="label">{t.feedback}</h2>
      {fbDone ? (
        <p className="status" role="status">{t.feedbackThanks}</p>
      ) : (
        <div style={{ maxWidth: 560, marginTop: 10 }}>
          <textarea className="field" rows={4} value={fb} onChange={(e) => setFb(e.target.value)} placeholder={t.feedbackPh} aria-label={t.feedback} />
          <button className="btn btn-sm" style={{ marginTop: 8 }} onClick={sendFeedback} disabled={!fb.trim()}>{t.send}</button>
        </div>
      )}

      <div className="row" style={{ marginTop: 40 }}>
        <button className="btn btn-ghost" onClick={signOut}>{t.signOut}</button>
      </div>

      <div style={{ marginTop: 48, maxWidth: 560 }}>
        {confirmDel ? (
          <div className="confirm" role="alertdialog">
            <p>{t.deleteConfirm}</p>
            <div className="row">
              <button className="btn btn-danger btn-sm" onClick={deleteAccount}>{t.deleteAccount}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDel(false)}>{t.cancel}</button>
            </div>
          </div>
        ) : (
          <button className="link-btn danger" onClick={() => setConfirmDel(true)}>{t.deleteAccount}</button>
        )}
      </div>
      {msg && <p className="error" role="alert">{msg}</p>}
    </AppShell>
  );
}
