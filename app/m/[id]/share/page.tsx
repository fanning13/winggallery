"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { toPng } from "html-to-image";
import { AppShell } from "@/components/AppShell";
import { TEMPLATES, SIZES, type ShareData, type ShareSize } from "@/components/ShareCards";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRequireUser, signedUrls } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Museum, Piece } from "@/lib/types";

function buildData(m: Museum, pieces: Piece[], photos: string[]): ShareData {
  const [y, mo, d] = m.visited_on.split("-").map(Number);
  const date = new Date(y, mo - 1, d);
  const monthShort = date.toLocaleDateString("en-US", { month: "short" }).toLowerCase();
  return {
    museum: m.name,
    fullName: m.full_name || m.name,
    city: m.city || "",
    dateShort: `${monthShort} ${d}`,
    monthYear: `${monthShort} ${y}`,
    dotted: `${String(mo).padStart(2, "0")}.${String(d).padStart(2, "0")}.${y}`,
    stamp: `’${String(y).slice(2)} ${String(mo).padStart(2, "0")} ${String(d).padStart(2, "0")}`,
    weekday: date.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase(),
    photos,
    titles: pieces.map((p) => p.title || ""),
    notes: pieces.map((p) => p.note || ""),
  };
}

export default function SharePage() {
  const user = useRequireUser();
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const [data, setData] = useState<ShareData | null>(null);
  const [empty, setEmpty] = useState(false);
  const [tpl, setTpl] = useState(0);
  const [size, setSize] = useState<ShareSize>("story");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const created: string[] = [];
    (async () => {
      const sb = supabaseBrowser();
      const [{ data: m }, { data: ps }] = await Promise.all([
        sb.from("museums").select("*").eq("id", id).single(),
        sb.from("pieces").select("*").eq("museum_id", id).order("slot"),
      ]);
      const pieces = (ps ?? []) as Piece[];
      if (!m || pieces.length === 0) { setEmpty(true); return; }
      const urls = await signedUrls(pieces.map((p) => p.photo_path));
      // Local copies of the photos, so the exported image isn't blocked by the browser.
      const photos = await Promise.all(
        pieces.map(async (p) => {
          try {
            const blob = await (await fetch(urls[p.photo_path])).blob();
            const u = URL.createObjectURL(blob);
            created.push(u);
            return u;
          } catch {
            return urls[p.photo_path];
          }
        })
      );
      setData(buildData(m as Museum, pieces, photos));
    })();
    return () => created.forEach((u) => URL.revokeObjectURL(u));
  }, [user, id]);

  const render = async () => {
    if (!exportRef.current) return null;
    await document.fonts.ready;
    const dataUrl = await toPng(exportRef.current, { pixelRatio: 2, cacheBust: true });
    return dataUrl;
  };
  const fileName = () => `wing-gallery-${TEMPLATES[tpl].id}-${size}.png`;

  const download = async () => {
    setBusy(true); setMsg("");
    try {
      const url = await render();
      if (!url) return;
      const a = document.createElement("a");
      a.href = url; a.download = fileName(); a.click();
    } catch (e) { console.error(e); setMsg(t.saveError); } finally { setBusy(false); }
  };

  const share = async () => {
    setBusy(true); setMsg("");
    try {
      const url = await render();
      if (!url) return;
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], fileName(), { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else await download();
    } catch (e) {
      if ((e as Error).name !== "AbortError") { console.error(e); setMsg(t.saveError); }
    } finally { setBusy(false); }
  };

  const dims = SIZES[size];
  const thumbScale = 0.42;
  const Selected = TEMPLATES[tpl].C;

  return (
    <AppShell>
      <Link href={`/m/${id}`} className="btn btn-ghost" style={{ marginTop: 32 }}>←</Link>
      <h1 className="h1-sm">{t.shareTitle}</h1>
      <p className="lede" style={{ marginTop: 8, fontSize: 17 }}>{t.shareSub}</p>
      {empty && <p className="status">{t.needPieces}</p>}
      {!empty && !data && <p className="status" role="status">{t.loading}</p>}
      {data && (
        <>
          <div className="seg" style={{ marginTop: 24 }} role="group">
            <button aria-pressed={size === "story"} onClick={() => setSize("story")}>{t.story}</button>
            <button aria-pressed={size === "post"} onClick={() => setSize("post")}>{t.post}</button>
          </div>
          <div className="share-grid">
            {TEMPLATES.map((T, i) => (
              <button key={T.id} className="share-opt" aria-pressed={tpl === i} onClick={() => setTpl(i)}>
                <div className="share-frame" style={{ width: dims.w * thumbScale, height: dims.h * thumbScale }}>
                  <div style={{ transform: `scale(${thumbScale})`, transformOrigin: "top left" }}>
                    <T.C size={size} d={data} />
                  </div>
                </div>
                <span>{T.name}</span>
              </button>
            ))}
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={share} disabled={busy}>{busy ? t.making : t.shareBtn}</button>
            <button className="btn btn-outline" onClick={download} disabled={busy}>{t.download}</button>
          </div>
          {msg && <p className="error" role="alert">{msg}</p>}
          <div className="offscreen" aria-hidden="true">
            <div ref={exportRef}>
              <Selected size={size} d={data} />
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
