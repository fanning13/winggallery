import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { askJson, str, MODEL_FAST, MODEL_STRONG } from "@/lib/openai";

export const maxDuration = 60;

const SYSTEM = `You identify artworks from visitors' phone photos taken in museums.
Photos can be tilted, have glare, frames, walls, or people in them.
If a wall label or any text is visible, read it and use it.
Only claim a specific artwork if you are genuinely confident. Never invent facts.
Reply with JSON only:
{"recognized": boolean, "confidence": "high"|"medium"|"low", "title": string, "artist": string, "year": string, "about": string, "label_text": string}
- recognized: true only if you know which specific artwork this is.
- If not recognized: give a short descriptive title (e.g. "Celadon vase with carved flowers"), artist as the likely culture or period if known, else "".
- about: 2 short, friendly sentences about the work's story or technique (or what is visible, if unknown). At most 45 words.
- label_text: any text you could read in the photo, else "".`;

export async function POST(req: Request) {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "not signed in" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const pieceId = str(body.pieceId);
  const hint = str(body.hint).slice(0, 300);
  const strong = body.strong === true;
  const lang = body.lang === "zh" ? "zh" : "en";
  if (!pieceId) return NextResponse.json({ error: "pieceId required" }, { status: 400 });

  // Row Level Security makes sure this only finds the user's own piece.
  const { data: piece } = await supabase.from("pieces").select("*, museums(name, full_name, city)").eq("id", pieceId).single();
  if (!piece) return NextResponse.json({ error: "not found" }, { status: 404 });

  const { data: file, error: dlErr } = await supabase.storage.from("photos").download(piece.photo_path);
  if (dlErr || !file) return NextResponse.json({ error: "photo not found" }, { status: 404 });
  const b64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  const m = piece.museums as { name: string; full_name: string | null; city: string | null } | null;
  const where = m ? `${m.full_name || m.name}${m.city ? `, ${m.city}` : ""}` : "a museum";
  const userText =
    `This photo was taken at ${where}.` +
    (hint ? ` The visitor adds this hint: "${hint}".` : "") +
    (lang === "zh" ? ` Write "about" in Simplified Chinese; keep title and artist in their usual English form.` : ` Write "about" in English.`);

  try {
    const r = await askJson({
      model: strong ? MODEL_STRONG() : MODEL_FAST(),
      system: SYSTEM,
      user: [
        { type: "text", text: userText },
        { type: "image_url", image_url: { url: `data:image/jpeg;base64,${b64}`, detail: "auto" } },
      ],
    });
    const recognized = r.recognized === true;
    const confident = recognized && r.confidence === "high";
    const patch = {
      title: str(r.title) || null,
      artist: str(r.artist) || null,
      year: str(r.year) || null,
      about: str(r.about) || null,
      ai_status: confident ? "confirmed" : recognized ? "pending" : "unknown",
    };
    const { data: updated, error } = await supabase.from("pieces").update(patch).eq("id", pieceId).select().single();
    if (error) throw error;
    return NextResponse.json({ piece: updated });
  } catch (e) {
    console.error("identify failed", e);
    await supabase.from("pieces").update({ ai_status: "unknown" }).eq("id", pieceId);
    return NextResponse.json({ error: "ai failed" }, { status: 502 });
  }
}
