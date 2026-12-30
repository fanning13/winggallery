"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRequireUser, signedUrls } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/image";
import type { Museum, Piece } from "@/lib/types";

const PALETTE = ["#6F9A6B", "#9486C2", "#5F8DB5", "#C9A23E", "#D98A9E", "#D4804F"];
const colorFor = (s: string) => PALETTE[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 0) % PALETTE.length];

export default function Gallery() {
  const user = useRequireUser();
  const { t, lang } = useI18n();
  const [museums, setMuseums] = useState<Museum[] | null>(null);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [pieceCount, setPieceCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const sb = supabaseBrowser();
    (async () => {
      const [{ data: ms }, { data: ps }] = await Promise.all([
        sb.from("museums").select("*").order("visited_on", { ascending: false }).order("created_at", { ascending: false }),
        sb.from("pieces").select("id, museum_id, slot, photo_path").order("slot"),
      ]);
      const list = (ms ?? []) as Museum[];
      const pieces = (ps ?? []) as Pick<Piece, "id" | "museum_id" | "slot" | "photo_path">[];
      setPieceCount(pieces.length);
      const first: Record<string, string> = {};
      pieces.forEach((p) => { if (!first[p.museum_id]) first[p.museum_id] = p.photo_path; });
      const urls = await signedUrls(Object.values(first));
      const c: Record<string, string> = {};
      Object.entries(first).forEach(([mid, path]) => { if (urls[path]) c[mid] = urls[path]; });
      setCovers(c);
      setMuseums(list);
    })();
  }, [user]);

  return (
    <AppShell>
      <div style={{ marginTop: 56 }}>
        <h1 className="h1">{t.building}</h1>
        {museums && museums.length > 0 && <p className="lede">{t.countLine(museums.length, pieceCount)}</p>}
        <div className="row" style={{ marginTop: 24 }}>
          <Link href="/checkin" className="btn">{t.imAtMuseum}</Link>
        </div>
      </div>
      {!museums ? (
        <p className="status" role="status" style={{ marginTop: 40 }}>{t.loading}</p>
      ) : museums.length === 0 ? (
        <div className="empty">
          <p>{t.emptyGallery}</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <Link href="/checkin" className="btn">{t.imAtMuseum}</Link>
            <Link href="/checkin?past=1" className="btn btn-ghost">{t.addPastVisit}</Link>
          </div>
        </div>
      ) : (
        <div className="grid">
          {museums.map((m) => (
            <Link key={m.id} href={`/m/${m.id}`} className="m-card">
              {covers[m.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="m-cover" src={covers[m.id]} alt="" />
              ) : (
                <span className="m-cover m-cover-empty" style={{ background: colorFor(m.name) }} aria-hidden="true">{m.name.charAt(0).toUpperCase()}</span>
              )}
              <span className="m-name">{m.name}</span>
              <span className="m-meta">{[m.city, formatDate(m.visited_on, lang)].filter(Boolean).join(", ")}</span>
            </Link>
          ))}
          <Link href="/checkin?past=1" className="m-add"><span aria-hidden="true" style={{ fontSize: 28 }}>+</span><span>{t.addPastVisit}</span></Link>
        </div>
      )}
    </AppShell>
  );
}
