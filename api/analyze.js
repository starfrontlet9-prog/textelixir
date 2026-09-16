const SYSTEM_PROMPT = (person, goal, concern) => `You are TextElixir, an expert at reading conversations and crafting perfect replies.
Analyze the conversation and respond ONLY with valid JSON in this exact shape:
{"read":"...","communicates":"...","strategy":"...","replies":{"confident":"...","warm":"...","third":"...","thirdLabel":"Flirty or Professional","thirdIcon":"💋 or 🌟"}}
- read: 2-3 sentence read of tone, engagement, momentum
- communicates: how the last message comes across
- strategy: specific, actionable next move (not vague)
- replies: 3 natural human-sounding replies, not robotic
Person context: ${person || "unknown"}. Goal: ${goal || "unspecified"}. Concern: ${concern || "none"}.`;

async function callClaude(apiKey, body) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Anthropic API error: ${res.status} ${JSON.stringify(err)}`);
  }
  return res.json();
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { conversation, image, person, goal, concern } = req.body || {};
  if (!conversation && !image) {
    return res.status(400).json({ error: "Provide a conversation or an image" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "API key not configured" });

  try {
    let conversationText = conversation;

    if (image) {
      const visionData = await callClaude(apiKey, {
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system:
          "You are a conversation extractor. Extract the conversation from this screenshot as plain text, preserving who said what. Format as:\nPerson A: message\nPerson B: message\nReturn ONLY the conversation text, nothing else.",
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
              { type: "text", text: "Extract this conversation as plain text." },
            ],
          },
        ],
      });
      conversationText = visionData?.content?.[0]?.text || "";
    }

    const analyzeData = await callClaude(apiKey, {
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM_PROMPT(person, goal, concern),
      messages: [{ role: "user", content: `Conversation:\n${conversationText || ""}` }],
    });

    const text = analyzeData?.content?.[0]?.text || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    res.status(200).json(parsed);
  } catch (e) {
    console.error("Analysis failed:", e);
    res.status(500).json({ error: "Analysis failed" });
  }
}
