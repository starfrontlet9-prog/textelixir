export default async function handler(req, res) {
res.setHeader("Access-Control-Allow-Origin", "*");
res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
res.setHeader("Access-Control-Allow-Headers", "Content-Type");
if (req.method === "OPTIONS") return res.status(200).end();
if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
const { conversation, person, goal, concern } = req.body;
const apiKey = process.env.VITE_ANTHROPIC_KEY;
if (!apiKey) return res.status(500).json({ error: "API key not configured" });
try {
const systemPrompt = You are TextElixir. Analyze the conversation and respond ONLY with valid JSON: {"read":"...","communicates":"...","strategy":"...","replies":{"confident":"...","warm":"...","third":"...","thirdLabel":"Flirty or Professional","thirdIcon":"💋 or 🌟"}}. Person: ${person||"unknown"}. Goal: ${goal||"unspecified"}. Concern: ${concern||"none"}.;
const analyzeRes = await fetch("https://api.anthropic.com/v1/messages", {
method: "POST",
headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
body: JSON.stringify({ model: "claude-opus-4-6", max_tokens: 1000, system: systemPrompt, messages: [{ role: "user", content: Conversation:\n${conversation||""} }] }),
});
const data = await analyzeRes.json();
const text = data?.content?.[0]?.text || "";
const clean = text.replace(/json|/g, "").trim();
const parsed = JSON.parse(clean);
res.status(200).json(parsed);
} catch (e) {
res.status(500).json({ error: "Analysis failed" });
}
}
