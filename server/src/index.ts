import "dotenv/config";
import express from "express";
import cors from "cors";
import Anthropic from "@anthropic-ai/sdk";
import { captainSystemPrompt } from "./systemPrompt.js";
import { chatRateLimit } from "./rateLimit.js";

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

app.post("/api/chat", chatRateLimit, async (req, res) => {
  const messages = req.body?.messages as ChatMessage[] | undefined;

  if (!Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages must be an array." });
  }
  if (messages.length > 30) {
    return res.status(400).json({ error: "Please keep the request to 30 messages or fewer." });
  }
  if (messages.some((message) =>
    !message ||
    (message.role !== "user" && message.role !== "assistant") ||
    typeof message.content !== "string"
  )) {
    return res.status(400).json({ error: "Each message must have a valid role and text content." });
  }
  if (messages.some((message) => message.content.length > 2000)) {
    return res.status(400).json({ error: "Each message must be 2,000 characters or fewer." });
  }

  res.status(200);
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const writeEvent = (data: unknown) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  if (!process.env.ANTHROPIC_API_KEY) {
    writeEvent({ type: "text", text: "I lost radio contact for a second. Try asking again." });
    writeEvent({ type: "done" });
    return res.end();
  }

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const stream = anthropic.messages.stream({
      model: "claude-sonnet-5-5",
      max_tokens: 800,
      system: captainSystemPrompt,
      messages,
    });

    stream.on("text", (text) => writeEvent({ type: "text", text }));
    await stream.done();
    writeEvent({ type: "done" });
  } catch (error) {
    console.error("Anthropic API error:", error);
    writeEvent({ type: "text", text: "I lost radio contact for a second. Try asking again." });
    writeEvent({ type: "done" });
  }

  res.end();
});

app.listen(port, () => {
  console.log(`Captain Sam server listening on http://localhost:${port}`);
});
