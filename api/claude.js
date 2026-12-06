import Anthropic from "@anthropic-ai/sdk";

// Reads ANTHROPIC_API_KEY from the Vercel environment variables.
const client = new Anthropic();
const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  // Only someone with the access code can use Jarvis (and spend API credit).
  const code = process.env.APP_PASSWORD;
  if (!code || req.headers["x-app-key"] !== code) {
    return res.status(401).json({ error: "Wrong or missing access code" });
  }

  const { messages, images = [], json = false } = req.body || {};
  if (!Array.isArray(messages) || !messages.length || messages.length > 60) {
    return res.status(400).json({ error: "Bad messages" });
  }
  const msgs = messages.map((m) => ({
    role: m && m.role === "assistant" ? "assistant" : "user",
    content: String((m && m.content) || "").slice(0, 200000),
  }));
  if (msgs[msgs.length - 1].role !== "user") {
    return res.status(400).json({ error: "Last message must be from the user" });
  }

  // Attach up to 6 images (photos of notes, scanned PDF pages) to the last message.
  const pics = (Array.isArray(images) ? images : [])
    .filter((i) => i && IMAGE_TYPES.has(i.type) && typeof i.data === "string")
    .slice(0, 6);
  if (pics.length) {
    const last = msgs[msgs.length - 1];
    last.content = [
      ...pics.map((i) => ({ type: "image", source: { type: "base64", media_type: i.type, data: i.data } })),
      { type: "text", text: last.content },
    ];
  }

  try {
    const params = {
      model: MODEL,
      max_tokens: 16000,
      output_config: { effort: json ? "medium" : "low" },
      messages: msgs,
    };
    // If Claude declines a request for safety reasons, let the API retry it on a suitable model.
    if (/^claude-(opus-5-5|sonnet-5-5)$/.test(MODEL)) {
      params.betas = ["server-side-fallback-2026-07-01"];
      params.fallbacks = "default";
    }
    const r = await client.beta.messages.create(params);
    if (r.stop_reason === "refusal") {
      return res.status(200).json({ text: "I can't help with that one. Try asking another way." });
    }
    const text = r.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    return res.status(200).json({ text });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "Rate limited" });
    if (e instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: "Server API key is missing or wrong" });
    if (e instanceof Anthropic.APIError) return res.status(502).json({ error: e.message });
    return res.status(500).json({ error: "Server error" });
  }
}
