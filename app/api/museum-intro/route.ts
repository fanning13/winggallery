import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { askJson, str, MODEL_FAST } from "@/lib/openai";

export const maxDuration = 30;

export async function POST(req: Request) {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "not signed in" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const museumId = str(body.museumId);
  const lang = body.lang === "zh" ? "zh" : "en";
  const { data: museum } = await supabase.from("museums").select("*").eq("id", museumId).single();
  if (!museum) return NextResponse.json({ error: "not found" }, { status: 404 });

  try {
    const r = await askJson({
      model: MODEL_FAST(),
      system:
        'You write short, warm introductions to museums. Only state facts you are confident about. Reply with JSON only: {"known": boolean, "full_name": string, "city": string, "intro": string}. intro: 2 sentences, at most 55 words, saying where the museum is (street, neighborhood or landmark) and what it is best known for. If you do not know this museum, set known to false and intro to "".',
      user:
        `Museum: "${museum.name}"${museum.city ? ` in ${museum.city}` : ""}.` +
        (lang === "zh" ? " Write intro in Simplified Chinese, keep full_name in its usual form." : " Write intro in English."),
      maxTokens: 300,
    });
    if (r.known !== true || !str(r.intro)) return NextResponse.json({ museum });
    const patch: Record<string, unknown> = { intro: str(r.intro), intro_by_ai: true };
    if (str(r.full_name)) patch.full_name = str(r.full_name);
    if (!museum.city && str(r.city)) patch.city = str(r.city);
    const { data: updated } = await supabase.from("museums").update(patch).eq("id", museumId).select().single();
    return NextResponse.json({ museum: updated ?? museum });
  } catch (e) {
    console.error("intro failed", e);
    return NextResponse.json({ error: "ai failed" }, { status: 502 });
  }
}
