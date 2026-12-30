"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

type Props = {
  value: string | null;
  placeholder: string;
  label: string;
  onSave: (v: string) => Promise<void> | void;
  className?: string;
  multiline?: boolean;
  as?: "p" | "h2" | "span";
  suffix?: ReactNode;
};

// Tap any text to edit it in place.
export function TapToEdit({ value, placeholder, label, onSave, className, multiline = true, as = "p", suffix }: Props) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  const ref = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  if (editing) {
    const save = async () => {
      setEditing(false);
      const v = draft.trim();
      if (v !== (value ?? "")) await onSave(v);
    };
    const common = {
      ref,
      value: draft,
      "aria-label": label,
      className: "field",
      onChange: (e: React.ChangeEvent<HTMLTextAreaElement & HTMLInputElement>) => setDraft(e.target.value),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === "Escape") setEditing(false);
        if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          save();
        }
      },
    };
    return (
      <div className="edit-wrap">
        {multiline ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn btn-sm" onClick={save}>{t.save}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>{t.cancel}</button>
        </div>
      </div>
    );
  }

  const Tag = as;
  const empty = !value;
  return (
    <Tag className={`editable ${className ?? ""} ${empty ? "is-empty" : ""}`}>
      <button
        type="button"
        className="editable-btn"
        title={t.tapToEdit}
        aria-label={`${label}: ${empty ? t.tapToEdit : value}`}
        onClick={() => {
          setDraft(value ?? "");
          setEditing(true);
        }}
      >
        {empty ? placeholder : value}
        {suffix}
      </button>
    </Tag>
  );
}
