"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRequireUser } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { nearbyMuseums, searchMuseums, type KnownMuseum } from "@/lib/museums";
import type { Museum } from "@/lib/types";

type Pick = { name: string; full?: string; city?: string; lat?: number; lng?: number };

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

function CheckIn() {
  const user = useRequireUser();
  const router = useRouter();
  const past = useSearchParams().get("past") === "1";
  const { t } = useI18n();
  const [phase, setPhase] = useState<"locating" | "choose" | "manual">(past ? "manual" : "locating");
  const [cands, setCands] = useState<(KnownMuseum & { km: number })[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState(todayISO());
  const [mine, setMine] = useState<Museum[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabaseBrowser().from("museums").select("*").order("visited_on", { ascending: false }).then(({ data }: { data: Museum[] | null }) => setMine(data ?? []));
  }, [user]);

  useEffect(() => {
    if (past) return;
    if (!navigator.geolocation) { setPhase("manual"); setNote(t.noGps); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const c = { lat: p.coords.latitude, lng: p.coords.longitude };
        setCoords(c);
        const near = nearbyMuseums(c.lat, c.lng);
        if (near.length) { setCands(near); setPhase("choose"); }
        else { setPhase("manual"); setNote(t.noneNearby); }
      },
      () => { setPhase("manual"); setNote(t.noGps); },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [past]);

  const pick = async (p: Pick) => {
    if (busy || !user) return;
    setBusy(true);
    const sb = supabaseBrowser();
    const existing = mine.find((m) => norm(m.name) === norm(p.name) || (p.full && norm(m.full_name) === norm(p.full)));
    if (existing) { router.push(`/m/${existing.id}`); return; }
    const { data, error } = await sb
      .from("museums")
      .insert({ name: p.name, full_name: p.full ?? p.name, city: p.city || null, lat: p.lat ?? coords?.lat ?? null, lng: p.lng ?? coords?.lng ?? null, visited_on: past ? date : todayISO() })
      .select()
      .single();
    if (error || !data) { setBusy(false); setNote(t.saveError); return; }
    router.push(`/m/${data.id}?slot=0`);
  };

  const beenHere = (c: KnownMuseum) => mine.some((m) => norm(m.name) === norm(c.name) || norm(m.full_name) === norm(c.full));
  const suggestions = searchMuseums(name);
  const title = phase === "choose" ? t.areYouHere : phase === "manual" ? t.whichMuseum : t.finding;

  return (
    <AppShell>
      <button className="btn btn-ghost" style={{ marginTop: 32 }} onClick={() => router.push("/gallery")}>← {t.allMuseums}</button>
      <h1 className="h1-sm">{title}</h1>
      {phase === "locating" && (
        <div>
          <p className="status" role="status">{t.finding}</p>
          <button className="link-btn" onClick={() => setPhase("manual")}>{t.somewhereElse}</button>
        </div>
      )}
      {phase === "choose" && (
        <div>
          <div className="cands">
            {cands.map((c) => (
              <button key={c.full} className="cand" disabled={busy} onClick={() => pick({ name: c.name, full: c.full, city: c.city, lat: c.lat, lng: c.lng })}>
                <span className="cand-name">{c.name}</span>
                <span className="cand-meta">{[c.city, beenHere(c) ? t.beenHere : ""].filter(Boolean).join(" · ")}</span>
              </button>
            ))}
          </div>
          <button className="link-btn" style={{ marginTop: 12 }} onClick={() => setPhase("manual")}>{t.somewhereElse}</button>
        </div>
      )}
      {phase === "manual" && (
        <form style={{ maxWidth: 620, marginTop: 20 }} onSubmit={(e) => { e.preventDefault(); if (name.trim()) pick({ name: name.trim(), city: city.trim() }); }}>
          {note && <p className="status" role="status">{note}</p>}
          <label htmlFor="mname" className="label" style={{ display: "block", margin: "20px 0 8px" }}>{t.museumName}</label>
          <input id="mname" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. The Met" autoComplete="off" autoFocus />
          {suggestions.length > 0 && (
            <div className="chips" style={{ marginTop: 10 }}>
              {suggestions.map((s) => (
                <button type="button" key={s.full} className="chip" onClick={() => pick({ name: s.name, full: s.full, city: s.city, lat: s.lat, lng: s.lng })}>{s.name}, {s.city}</button>
              ))}
            </div>
          )}
          <label htmlFor="mcity" className="label" style={{ display: "block", margin: "20px 0 8px" }}>{t.city}</label>
          <input id="mcity" className="field" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="off" />
          {past && (
            <>
              <label htmlFor="mdate" className="label" style={{ display: "block", margin: "20px 0 8px" }}>{t.visitDate}</label>
              <input id="mdate" type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} />
            </>
          )}
          <button className="btn" style={{ marginTop: 24 }} disabled={busy || !name.trim()}>{t.start}</button>
          {mine.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <p className="label" style={{ margin: "0 0 10px" }}>{t.backAt}</p>
              <div className="chips">
                {mine.slice(0, 5).map((m) => (
                  <button type="button" key={m.id} className="chip" onClick={() => router.push(`/m/${m.id}`)}>{m.name}</button>
                ))}
              </div>
            </div>
          )}
        </form>
      )}
    </AppShell>
  );
}

export default function Page() {
  return (
    <Suspense>
      <CheckIn />
    </Suspense>
  );
}
