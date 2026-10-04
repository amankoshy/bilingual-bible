import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_ORIGINS = [
  "https://bilingual-bible.lovable.app",
  "https://id-preview--702758c8-1ee3-40b2-b0cf-e5bc3ab99a24.lovable.app",
];

const slugify = (b: string) =>
  b.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

const PROMPT = `You rewrite Bible study commentary in simple, warm, easy-to-read English for a family/church audience.
Rules:
- Paraphrase in your own words but keep EXACTLY the meaning the commentary intends. Do not add new ideas, opinions or doctrine. Do not drop points.
- Keep the same structure: each paragraph starts with the same verse reference it started with in the source (e.g. "1:1–5 " or "1:2 "), followed by the explanation. Separate paragraphs with a blank line. Never start a paragraph with any other reference.
- When the source cites other Bible passages, keep those citations inside that same paragraph, written exactly as in the source (e.g. "Gen. 35:19", "Luke 2:4–7", "cf. 4:11").
- Plain text only. No markdown, no headings, no bullet symbols.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const { book, chapter } = await req.json();
    if (typeof book !== "string" || !Number.isInteger(chapter) || chapter < 0 || chapter > 200 || book.length > 40)
      return json({ error: "Invalid request" }, 400);

    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: cached } = await db
      .from("commentary_paraphrase")
      .select("content")
      .eq("book", book)
      .eq("chapter", chapter)
      .maybeSingle();
    if (cached) return json({ content: cached.content });

    const origin = req.headers.get("origin") ?? "";
    const base = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
    const srcRes = await fetch(`${base}/commentary/${slugify(book)}.json`);
    if (!srcRes.ok) return json({ error: "Commentary not found" }, 404);
    const src = await srcRes.json();
    const source: string = src[String(chapter)] || "";
    if (!source) return json({ error: "Commentary not found" }, 404);

    const ai = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": Deno.env.get("LOVABLE_API_KEY")!,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        instructions: PROMPT,
        input: `${book} chapter ${chapter} commentary:\n\n${source}`,
      }),
    });
    if (!ai.ok || !ai.body) {
      console.error("AI error", ai.status, await ai.text());
      const status = ai.status === 429 || ai.status === 402 ? ai.status : 502;
      return json({ error: status === 429 ? "Too many requests, try again shortly." : status === 402 ? "AI credits exhausted." : "Could not prepare the meaning right now." }, status);
    }

    const reader = ai.body.getReader();
    const dec = new TextDecoder();
    let buf = "", out = "";
    const seen: string[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const d = line.slice(5).trim();
        if (!d || d === "[DONE]") continue;
        try {
          const ev = JSON.parse(d);
          if (ev.type === "response.output_text.delta") out += ev.delta;
          else if (seen.length < 15) seen.push(d.slice(0, 300));
        } catch { /* ignore */ }
      }
    }
    out = out.trim();
    if (!out) console.error("empty", JSON.stringify(seen));
    if (!out) return json({ error: "Could not prepare the meaning right now." }, 502);

    await db.from("commentary_paraphrase").upsert({ book, chapter, content: out });
    return json({ content: out });
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong" }, 500);
  }
});
