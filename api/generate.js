export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { type = "song", idea = "", tone = "", section = "all" } = req.body || {};
  if (!idea.trim()) return res.status(400).json({ error: "Please add some text first." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "Server is missing GEMINI_API_KEY." });

  // Tries the main model, then backups
  const models = [
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
  ];

  const want = section === "all" ? ["title", "description", "hashtags"] : [section];
  const prompt = `You write YouTube copy for an AI film and music studio.
Content type: ${type}
Topic / notes: ${idea}
${tone.trim() ? `Tone of voice: ${tone.trim()}. Apply it clearly to the writing.` : "Tone: natural and engaging, avoid generic marketing phrases."}

Return JSON with exactly these keys: ${want.join(", ")}.
- title: one catchy YouTube title, under 70 characters.
- description: 80-120 words, engaging first line, plain text, no hashtags.
- hashtags: 8-10 relevant hashtags in one string separated by spaces, each starting with #.
Be fresh and specific. If regenerating, take a different angle.`;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let lastErr = "AI request failed.";

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 1 },
            }),
          }
        );
        const data = await r.json();
        if (r.ok) {
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
          return res.status(200).json(JSON.parse(text));
        }
        lastErr = data?.error?.message || lastErr;
        if (![429, 500, 503].includes(r.status)) break; // not a busy error, try next model
        await sleep(1200 * (attempt + 1));
      } catch (e) {
        lastErr = "Network problem. Try again.";
      }
    }
  }
  const busy = /demand|overload|quota|unavailable/i.test(lastErr);
  return res.status(502).json({
    error: busy ? "The AI is busy right now. Please try again in a few seconds." : lastErr,
  });
}