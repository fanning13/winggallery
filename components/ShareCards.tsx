/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";

// Share images for Instagram. English only. Built at 540px wide and exported at 2x:
// story 1080 x 1920 (9:16), post 1080 x 1350 (4:5).
export type ShareSize = "story" | "post";
export type ShareData = {
  museum: string;
  fullName: string;
  city: string;
  dateShort: string; // "dec 6"
  monthYear: string; // "dec 2026"
  dotted: string; // "12.06.2026"
  stamp: string; // "'26 12 06"
  weekday: string; // "saturday"
  photos: string[]; // up to 5, in slot order
  titles: string[];
  notes: string[];
};

const W = 540;
const H = { story: 960, post: 675 };
const pen: CSSProperties = { fontFamily: "var(--f-pen), cursive" };
const mono: CSSProperties = { fontFamily: "var(--f-mono), monospace" };
const grot: CSSProperties = { fontFamily: "var(--f-grotesk), sans-serif" };
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const lower = (s: string) => s.toLowerCase();

function Img({ src, style }: { src?: string; style: CSSProperties }) {
  if (!src) return null;
  return <img src={src} alt="" style={{ display: "block", objectFit: "cover", ...style }} />;
}

type Slot = { l: number; t: number; w: number; h: number; r: number; polaroid?: boolean; caption?: boolean; tape?: boolean };

/* ---------- C · Scrapbook ---------- */
const SCRAP: Record<ShareSize, Slot[]> = {
  story: [
    { l: 56, t: 250, w: 268, h: 200, r: -3, polaroid: true, caption: true, tape: true },
    { l: 334, t: 410, w: 156, h: 124, r: 6, polaroid: true, caption: true },
    { l: 40, t: 584, w: 196, h: 146, r: -5, tape: true },
    { l: 292, t: 626, w: 176, h: 132, r: 4, polaroid: true, caption: true },
    { l: 70, t: 764, w: 160, h: 112, r: 3, tape: true },
  ],
  post: [
    { l: 36, t: 128, w: 220, h: 160, r: -3, polaroid: true, caption: true, tape: true },
    { l: 300, t: 146, w: 164, h: 122, r: 5, polaroid: true, caption: true },
    { l: 40, t: 382, w: 176, h: 124, r: -4, tape: true },
    { l: 246, t: 356, w: 146, h: 110, r: 4, polaroid: true },
    { l: 372, t: 486, w: 132, h: 100, r: -3, tape: true },
  ],
};

export function Scrapbook({ size, d }: { size: ShareSize; d: ShareData }) {
  const n = d.photos.length;
  const story = size === "story";
  const note = d.notes.find(Boolean);
  return (
    <div style={{ position: "relative", width: W, height: H[size], overflow: "hidden", backgroundColor: "#F6F5F0", backgroundImage: "linear-gradient(#E2E0D6 1px, transparent 1px), linear-gradient(90deg, #E2E0D6 1px, transparent 1px)", backgroundSize: "24px 24px", color: "#1D2622" }}>
      <div style={{ position: "absolute", left: 32, top: story ? 84 : 18, width: story ? 300 : 420, transform: "rotate(-2deg)" }}>
        <p style={{ ...pen, margin: 0, fontSize: d.museum.length > 16 ? (story ? 38 : 34) : story ? 50 : 42, lineHeight: 1 }}>
          {lower(d.museum)}
          {story ? <br /> : ", "}
          {d.dateShort}
        </p>
        <p style={{ ...pen, margin: "4px 0 0", fontSize: story ? 26 : 24 }}>{n === 5 ? "5 pieces" : `${n} ${n === 1 ? "piece" : "pieces"}`} i couldn’t leave behind</p>
      </div>
      <div style={{ ...mono, position: "absolute", right: 26, top: story ? 168 : 30, width: 146, padding: "10px 12px", background: "#F2C14E", borderRight: "4px dotted #F6F5F0", transform: "rotate(7deg)", fontSize: 10, lineHeight: 1.6, boxShadow: "0 4px 10px rgba(0,0,0,.12)", display: story ? "block" : "none" }}>
        <div>{cut(lower(d.fullName), 40)}</div>
        <div style={{ marginTop: 4, fontSize: 13 }}>{d.dotted}</div>
      </div>
      {SCRAP[size].map((s, i) => {
        const src = d.photos[i];
        if (!src) return null;
        const pad = s.polaroid ? 10 : 0;
        return (
          <div key={i} style={{ position: "absolute", left: s.l, top: s.t, transform: `rotate(${s.r}deg)` }}>
            <div style={{ background: "#fff", padding: s.polaroid ? `${pad}px ${pad}px 0` : 0, boxShadow: "0 8px 18px rgba(29,38,34,.2)" }}>
              <Img src={src} style={{ width: s.w, height: s.h }} />
              {s.polaroid && <div style={{ ...pen, width: s.w, padding: "4px 2px 8px", fontSize: s.w > 200 ? 24 : 20, lineHeight: 1.1, minHeight: s.caption ? 0 : 14 }}>{s.caption ? cut(lower(d.titles[i] || ""), s.w > 200 ? 30 : 20) : ""}</div>}
            </div>
            {s.tape && <span style={{ position: "absolute", left: "50%", top: -12, width: 84, height: 24, marginLeft: -42, transform: `rotate(${-s.r * 1.5 + 3}deg)`, background: i % 2 ? "rgba(143,180,214,.75)" : "repeating-linear-gradient(45deg, rgba(247,168,196,.8) 0 7px, rgba(255,255,255,.7) 7px 14px)" }} />}
          </div>
        );
      })}
      <p style={{ ...pen, position: "absolute", left: story ? 258 : 40, top: story ? 812 : 560, width: story ? 250 : 300, margin: 0, fontSize: story ? 30 : 26, lineHeight: 1.05, color: "#2F5B3A", transform: "rotate(-3deg)" }}>
        {note ? `“${cut(note, 64)}”` : n === 5 ? "found all 5." : "still hunting…"}
      </p>
      <span style={{ ...mono, position: "absolute", right: 28, bottom: story ? 56 : 18, fontSize: 11 }}>wing gallery</span>
    </div>
  );
}

/* ---------- D · Zine cover ---------- */
export function Zine({ size, d }: { size: ShareSize; d: ShareData }) {
  const story = size === "story";
  const n = d.photos.length;
  const rest = d.photos.slice(1, 5);
  const hero = story ? { l: 92, t: 300, s: 356 } : { l: 228, t: 176, s: 284 };
  const thumbs = story
    ? [{ l: 372, t: 712, r: -6 }, { l: 392, t: 758, r: 5 }, { l: 364, t: 806, r: -2 }, { l: 388, t: 852, r: 4 }]
    : [{ l: 28, t: 470, r: -6 }, { l: 128, t: 492, r: 5 }, { l: 44, t: 560, r: 3 }, { l: 142, t: 578, r: -4 }];
  return (
    <div style={{ ...grot, position: "relative", width: W, height: H[size], overflow: "hidden", background: "#2340D8", color: "#fff" }}>
      <p style={{ position: "absolute", left: 22, top: story ? 80 : 14, margin: 0, fontSize: story ? 124 : 96, fontWeight: 800, lineHeight: 0.82, letterSpacing: "-0.05em" }}>wing<br />gallery</p>
      <div style={{ position: "absolute", right: 24, top: story ? 92 : 24, textAlign: "right", fontSize: 13, fontWeight: 700, lineHeight: 1.4 }}>
        <div>{cut(lower(d.museum), 22)}</div>
        <div>{lower(d.city)}</div>
        <div>{d.monthYear}</div>
      </div>
      <div style={{ position: "absolute", left: hero.l, top: hero.t, width: hero.s, height: hero.s, borderRadius: "50%", background: "#F7A8C4", padding: 14 }}>
        <Img src={d.photos[0]} style={{ width: "100%", height: "100%", borderRadius: "50%" }} />
      </div>
      <span style={{ position: "absolute", left: hero.l + hero.s - 70, top: hero.t + 4, padding: "7px 11px", background: "#F2E05A", color: "#1D2622", fontSize: 15, fontWeight: 800, transform: "rotate(8deg)" }}>my #1</span>
      <div style={{ position: "absolute", left: 26, top: story ? 704 : 196, width: story ? 320 : 190 }}>
        <p style={{ margin: 0, fontSize: story ? 32 : 27, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.02em" }}>{n} {n === 1 ? "thing" : "things"} I couldn’t walk away from</p>
        <p style={{ margin: "12px 0 0", fontSize: 14, fontWeight: 500, lineHeight: 1.45 }}>
          {d.titles.slice(0, 3).filter(Boolean).map((x, i) => (
            <span key={i} style={{ display: "block" }}>+ {cut(x, story ? 36 : 26)}</span>
          ))}
        </p>
      </div>
      {rest.map((src, i) => (
        <Img key={i} src={src} style={{ position: "absolute", left: thumbs[i].l, top: thumbs[i].t, width: 116, height: 86, border: "5px solid #fff", transform: `rotate(${thumbs[i].r}deg)` }} />
      ))}
    </div>
  );
}

/* ---------- E · Photo dump ---------- */
export function Dump({ size, d }: { size: ShareSize; d: ShareData }) {
  const story = size === "story";
  const n = d.photos.length;
  const top = story ? 104 : 42;
  const bigH = story ? 300 : 230;
  const rowH = story ? 220 : 168;
  const gap = 12;
  const boxes = [
    { l: 28, t: top, w: 484, h: bigH },
    { l: 28, t: top + bigH + gap, w: 236, h: rowH },
    { l: 276, t: top + bigH + gap, w: 236, h: rowH },
    { l: 28, t: top + bigH + rowH + gap * 2, w: 236, h: rowH },
    { l: 276, t: top + bigH + rowH + gap * 2, w: 236, h: rowH },
  ];
  const footerTop = boxes[4].t + rowH + 14;
  return (
    <div style={{ ...mono, position: "relative", width: W, height: H[size], overflow: "hidden", background: "#fff", color: "#1D2622" }}>
      <div style={{ position: "absolute", left: 28, right: 28, top: story ? 80 : 18, display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4D5852" }}>
        <span>({d.dateShort}) {lower(d.city || d.museum)}</span>
        <span>{n}/5</span>
      </div>
      {boxes.map((b, i) =>
        d.photos[i] ? (
          <div key={i} style={{ position: "absolute", left: b.l, top: b.t, width: b.w, height: b.h, overflow: "hidden" }}>
            <Img src={d.photos[i]} style={{ width: "100%", height: "100%" }} />
            <span style={{ position: "absolute", right: 10, bottom: 8, fontSize: i === 0 ? 15 : 12, fontWeight: 500, color: "#F2762E", textShadow: "0 0 5px rgba(242,118,46,.6)" }}>{d.stamp}</span>
          </div>
        ) : null
      )}
      <div style={{ position: "absolute", left: 28, right: 28, top: footerTop, display: "flex", justifyContent: "space-between", fontSize: 11, color: "#4D5852" }}>
        <span>{n} {n === 1 ? "piece" : "pieces"}, one {d.weekday} at {cut(lower(d.museum), 22)}.</span>
        <span>wing gallery</span>
      </div>
    </div>
  );
}

export const TEMPLATES = [
  { id: "scrapbook", name: "Scrapbook", C: Scrapbook },
  { id: "zine", name: "Zine", C: Zine },
  { id: "dump", name: "Photo dump", C: Dump },
] as const;
export const SIZES = { story: { w: W, h: H.story }, post: { w: W, h: H.post } };
