"use client";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { TapToEdit } from "@/components/TapToEdit";
import { Stars } from "@/components/Stars";
import { PiecePanel } from "@/components/PiecePanel";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRequireUser, signedUrls } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { compressImage, formatDate } from "@/lib/image";
import { REASON_TAGS, type Museum, type Piece, type ReasonTag } from "@/lib/types";

function Room() {
  const user = useRequireUser();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const startSlot = useSearchParams().get("slot");
  const { t, lang } = useI18n();
  const [museum, setMuseum] = useState<Museum | null>(null);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<number>(startSlot !== null ? Number(startSlot) : -1);
  const [busy, setBusy] = useState("");
  const [identifying, setIdentifying] = useState<Record<string, boolean>>({});
  const [introBusy, setIntroBusy] = useState(false);
  const [err, setErr] = useState("");

  const sb = supabaseBrowser();

  const load = useCallback(async () => {
    const [{ data: m }, { data: ps }] = await Promise.all([
      sb.from("museums").select("*").eq("id", id).single(),
      sb.from("pieces").select("*").eq("museum_id", id).order("slot"),
    ]);
    if (!m) { router.replace("/gallery"); return; }
    setMuseum(m as Museum);
    const list = (ps ?? []) as Piece[];
    setPieces(list);
    setUrls(await signedUrls(list.map((p) => p.photo_path)));
  }, [id, router, sb]);

  useEffect(() => { if (user) load(); }, [user, load]);

  // Write a museum introduction once, right after the museum is created.
  useEffect(() => {
    if (!museum || museum.intro !== null || introBusy) return;
    setIntroBusy(true);
    fetch("/api/museum-intro", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ museumId: museum.id, lang }) })
      .then((r) => r.json())
      .then((j) => { if (j.museum) setMuseum(j.museum); else setMuseum((m) => (m ? { ...m, intro: "" } : m)); })
      .catch(() => setMuseum((m) => (m ? { ...m, intro: "" } : m)))
      .finally(() => setIntroBusy(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [museum?.id, museum?.intro]);

  const updateMuseum = async (patch: Partial<Museum>) => {
    if (!museum) return;
    setMuseum({ ...museum, ...patch });
    const { error } = await sb.from("museums").update(patch).eq("id", museum.id);
    if (error) setErr(t.saveError);
  };

  const identify = async (piece: Piece, opts: { hint?: string; strong?: boolean } = {}) => {
    setIdentifying((s) => ({ ...s, [piece.id]: true }));
    try {
      const r = await fetch("/api/identify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pieceId: piece.id, lang, ...opts }) });
      const j = await r.json();
      if (j.piece) setPieces((ps) => ps.map((p) => (p.id === piece.id ? j.piece : p)));
      else setPieces((ps) => ps.map((p) => (p.id === piece.id ? { ...p, ai_status: "unknown" } : p)));
    } catch {
      setPieces((ps) => ps.map((p) => (p.id === piece.id ? { ...p, ai_status: "unknown" } : p)));
    } finally {
      setIdentifying((s) => ({ ...s, [piece.id]: false }));
    }
  };

  const addPhoto = async (file: File, slot: number) => {
    if (!user || !museum) return;
    setErr("");
    setBusy(t.uploading);
    try {
      const blob = await compressImage(file);
      const path = `${user.id}/${museum.id}/${crypto.randomUUID()}.jpg`;
      const up = await sb.storage.from("photos").upload(path, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error;
      const { data, error } = await sb.from("pieces").insert({ museum_id: museum.id, slot, photo_path: path, ai_status: "pending" }).select().single();
      if (error || !data) throw error;
      const piece = data as Piece;
      setUrls({ ...urls, ...(await signedUrls([path])) });
      setPieces((ps) => [...ps.filter((p) => p.slot !== slot), piece].sort((a, b) => a.slot - b.slot));
      setBusy("");
      identify(piece);
    } catch (e) {
      console.error(e);
      setBusy("");
      setErr(t.saveError);
    }
  };

  const updatePiece = async (piece: Piece, patch: Partial<Piece>) => {
    setPieces((ps) => ps.map((p) => (p.id === piece.id ? { ...p, ...patch } : p)));
    const { error } = await sb.from("pieces").update(patch).eq("id", piece.id);
    if (error) setErr(t.saveError);
  };

  const removePiece = async (piece: Piece) => {
    await sb.from("pieces").delete().eq("id", piece.id);
    sb.storage.from("photos").remove([piece.photo_path]).catch(() => {});
    setPieces((ps) => ps.filter((p) => p.id !== piece.id));
    setSel(-1);
  };

  if (!museum) return <AppShell><p className="status" style={{ marginTop: 40 }}>{t.loading}</p></AppShell>;

  const bySlot: Record<number, Piece> = {};
  pieces.forEach((p) => { bySlot[p.slot] = p; });
  const n = pieces.length;
  const nextEmpty = [0, 1, 2, 3, 4].find((i) => !bySlot[i]);
  const selPiece = sel >= 0 ? bySlot[sel] : undefined;

  let panel;
  if (sel < 0) {
    panel = (
      <div>
        <p className="muted small" style={{ margin: 0 }}>{t.spots(n)}</p>
        <h2 className="h2">{museum.full_name || museum.name}</h2>
        {introBusy ? (
          <p className="status" role="status">{t.writingIntro}</p>
        ) : (
          <TapToEdit className="body" label={museum.full_name || museum.name} value={museum.intro} placeholder={t.addIntro} onSave={(v) => updateMuseum({ intro: v, intro_by_ai: false })} />
        )}
        {museum.intro && museum.intro_by_ai && !introBusy && <p className="muted small" style={{ margin: "6px 0 0" }}>{t.foundByAi}</p>}

        <h3 className="label">{t.howEnded}</h3>
        <TapToEdit
          className="body"
          label={t.howEnded}
          value={museum.reason}
          placeholder={t.howEndedPh}
          onSave={(v) => updateMuseum({ reason: v })}
          suffix={museum.reason_tag ? <span className="tag"> #{t.tags[museum.reason_tag as ReasonTag] ?? museum.reason_tag}</span> : null}
        />
        <div className="chips" style={{ marginTop: 10 }}>
          {REASON_TAGS.map((tag) => (
            <button key={tag} className="chip" aria-pressed={museum.reason_tag === tag} style={museum.reason_tag === tag ? { background: "var(--ink)", color: "var(--bg)", borderColor: "var(--ink)" } : undefined} onClick={() => updateMuseum({ reason_tag: museum.reason_tag === tag ? null : tag })}>
              #{t.tags[tag]}
            </button>
          ))}
        </div>

        <h3 className="label">{t.myReview}</h3>
        <Stars value={museum.rating} onChange={(v) => updateMuseum({ rating: v })} />
        <TapToEdit className="quote" label={t.myReview} value={museum.review} placeholder={t.reviewPh} onSave={(v) => updateMuseum({ review: v })} />
      </div>
    );
  } else if (selPiece) {
    panel = (
      <PiecePanel
        key={selPiece.id}
        piece={selPiece}
        url={urls[selPiece.photo_path]}
        identifying={!!identifying[selPiece.id]}
        onBack={() => setSel(-1)}
        onUpdate={(patch) => updatePiece(selPiece, patch)}
        onIdentify={(opts) => identify(selPiece, opts)}
        onRemove={() => removePiece(selPiece)}
        onNext={nextEmpty !== undefined ? () => setSel(nextEmpty) : undefined}
      />
    );
  } else {
    panel = (
      <div>
        <button className="link-btn" onClick={() => setSel(-1)}>← {t.overview}</button>
        <h2 className="h2">{n === 0 ? t.firstSpot : t.openSpot}</h2>
        <p className="body">{n === 0 ? t.firstSpotText : t.openSpotText}</p>
        <div className="row" style={{ marginTop: 22 }}>
          <label className="btn" style={busy ? { opacity: 0.5, pointerEvents: "none" } : undefined}>
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) addPhoto(f, sel); }} />
            {t.takePhoto}
          </label>
        </div>
        {busy && <p className="status" role="status">{busy}</p>}
      </div>
    );
  }

  return (
    <AppShell>
      <div className="row" style={{ marginTop: 32, justifyContent: "space-between" }}>
        <Link href="/gallery" className="btn btn-ghost">← {t.allMuseums}</Link>
        {n > 0 && <Link href={`/m/${museum.id}/share`} className="btn">{t.share}</Link>}
      </div>
      <h1 className="h1-sm">{museum.name}</h1>
      <p className="lede" style={{ marginTop: 8, fontSize: 17 }}>{[museum.city, formatDate(museum.visited_on, lang)].filter(Boolean).join(", ")}</p>
      {err && <p className="error" role="alert">{err}</p>}
      <div className="room">
        <div className="room-left">
          <div className="fan">
            {[0, 1, 2, 3, 4].map((i) => {
              const p = bySlot[i];
              return (
                <button
                  key={i}
                  className={`fan-card ${sel === i ? "sel" : ""} ${p ? "" : "empty-slot"}`}
                  style={{ ["--rot" as string]: `${-36 + i * 18}deg`, ["--z" as string]: i + 1 }}
                  aria-pressed={sel === i}
                  aria-label={p ? p.title || t.untitled : `${t.openSpot} ${i + 1}`}
                  onClick={() => setSel(sel === i ? -1 : i)}
                >
                  {p ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {urls[p.photo_path] && <img src={urls[p.photo_path]} alt="" />}
                      {p.ai_status === "pending" && <span className="dots-badge" aria-hidden="true" />}
                    </>
                  ) : (
                    <span aria-hidden="true" style={{ fontSize: 28 }}>+</span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="muted small" style={{ textAlign: "center", margin: "4px 0 0" }}>{t.hoverHint}</p>
        </div>
        <div className="room-right">{panel}</div>
      </div>
    </AppShell>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Room />
    </Suspense>
  );
}
