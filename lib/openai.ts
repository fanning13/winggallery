// Server-only helper for calling OpenAI. The key never reaches the browser.
type Content = string | Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string; detail?: "low" | "high" | "auto" } }>;

export async function askJson(opts: { model: string; system: string; user: Content; maxTokens?: number }) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: opts.model,
      response_format: { type: "json_object" },
      max_completion_tokens: opts.maxTokens ?? 600,
      messages: [
        { role: "system", content: opts.system },
        { role: "user", content: opts.user },
      ],
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI ${res.status}: ${text.slice(0, 300)}`);
  }
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    const m = String(raw).match(/\{[\s\S]*\}/);
    return m ? (JSON.parse(m[0]) as Record<string, unknown>) : {};
  }
}

export const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
export const MODEL_FAST = () => process.env.OPENAI_MODEL_FAST || "gpt-6-luna";
export const MODEL_STRONG = () => process.env.OPENAI_MODEL_STRONG || "gpt-6.1-terra";
