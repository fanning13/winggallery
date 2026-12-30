"use client";
import { useState } from "react";
import { TapToEdit } from "./TapToEdit";
import { useI18n } from "@/lib/i18n";
import type { Piece } from "@/lib/types";

type Props = {
  piece: Piece;
  url?: string;
  identifying: boolean;
  onBack: () => void;
  onUpdate: (patch: Partial<Piece>) => Promise<void>;
  onIdentify: (opts: { hint?: string; strong?: boolean }) => Promise<void>;
  onRemove: () => Promise<void>;
  onNext?: () => void;
};

export function PiecePanel({ piece, url, identifying, onBack, onUpdate, onIdentify, onRemove, onNext }: Props) {
  const { t } = useI18n();
  const [fixing, setFixing] = useState(false);
  const [hint, setHint] = useState("");
  const [note, setNote] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);

  // Editing a field yourself means you know what it is.
  const edit = (patch: Partial<Piece>) => onUpdate({ ...patch, ai_status: "confirmed" });

  return (
    <div>
      <button className="link-btn" onClick={onBack}>← {t.overview}</button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img className="piece-photo" src={url} alt={piece.title || t.untitled} />}

      {identifying ? (
        <p className="status" role="status">{t.identifying}</p>
      ) : (
        (piece.ai_status === "pending" || piece.ai_status === "unknown") && (
          <div className="badge" role="status">
            <span>{piece.ai_status === "pending" ? t.pendingBadge : piece.title ? t.unknownBadge : t.aiFailed}</span>
            {!fixing ? (
              <div className="row" style={{ marginTop: 10 }}>
                {piece.ai_status === "pending" && (
                  <button className="btn btn-sm" onClick={() => onUpdate({ ai_status: "confirmed" })}>{t.yesRight}</button>
                )}
                <button className="btn btn-outline btn-sm" onClick={() => setFixing(true)}>{piece.ai_status === "pending" ? t.notRight : t.tryAgain}</button>
              </div>
            ) : (
              <div style={{ marginTop: 10 }}>
                <input className="field" value={hint} onChange={(e) => setHint(e.target.value)} placeholder={t.hintPh} aria-label={t.hintPh} />
                <div className="row" style={{ marginTop: 10 }}>
                  <button className="btn btn-sm" onClick={() => { setFixing(false); onIdentify({ hint }); }}>{t.tryAgain}</button>
                  <button className="btn btn-outline btn-sm" onClick={() => { setFixing(false); onIdentify({ hint, strong: true }); }}>{t.tryStronger}</button>
                </div>
              </div>
            )}
          </div>
        )
      )}

      <TapToEdit as="h2" className="h2" multiline={false} label={t.untitled} value={piece.title} placeholder={t.untitled} onSave={(v) => edit({ title: v })} />
      <div className="byline">
        <TapToEdit as="span" multiline={false} label={t.artist} value={piece.artist} placeholder={t.artist} onSave={(v) => edit({ artist: v })} />
        <span aria-hidden="true" style={{ whiteSpace: "pre" }}>, </span>
        <TapToEdit as="span" multiline={false} label={t.year} value={piece.year} placeholder={t.year} onSave={(v) => edit({ year: v })} />
      </div>

      <h3 className="label">{t.myNote}</h3>
      {piece.note ? (
        <TapToEdit className="note" label={t.myNote} value={piece.note} placeholder="" onSave={(v) => onUpdate({ note: v })} />
      ) : (
        <div>
          <label htmlFor="quick-note" className="muted" style={{ display: "block", margin: "6px 0 8px", fontSize: 15 }}>{t.notePrompt}</label>
          <textarea id="quick-note" className="field" rows={3} style={{ fontFamily: "var(--serif)", fontSize: 20 }} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn btn-sm" disabled={!note.trim()} onClick={() => onUpdate({ note: note.trim() })}>{t.saveNote}</button>
          </div>
        </div>
      )}
      {piece.note && onNext && (
        <div className="row" style={{ marginTop: 18 }}>
          <button className="btn" onClick={onNext}>{t.nextPiece}</button>
        </div>
      )}

      <h3 className="label">{t.about}</h3>
      <TapToEdit className="body" label={t.about} value={piece.about} placeholder={t.aboutPh} onSave={(v) => onUpdate({ about: v })} />

      <div style={{ marginTop: 36 }}>
        {confirmDel ? (
          <div className="confirm" role="alertdialog">
            <p>{t.letGoConfirm}</p>
            <div className="row">
              <button className="btn btn-danger btn-sm" onClick={onRemove}>{t.yesLetGo}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDel(false)}>{t.keep}</button>
            </div>
          </div>
        ) : (
          <button className="link-btn danger" onClick={() => setConfirmDel(true)}>{t.letGo}</button>
        )}
      </div>
    </div>
  );
}
