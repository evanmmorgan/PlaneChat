import "dotenv/config";
import express from "express";
import cors from "cors";
import { captainSystemPrompt, createAircraftContext } from "./systemPrompt.js";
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
  const flightType = typeof req.body?.flightType === "string" ? req.body.flightType.trim() : "";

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
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const writeEvent = (data: unknown) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const upstream = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai-fast",
        messages: [
          { role: "system", content: `${captainSystemPrompt}\n\n${createAircraftContext(flightType)}` },
          ...messages,
        ],
        max_tokens: 800,
        stream: true,
      }),
    });

    if (!upstream.ok) {
      throw new Error(`Free AI provider returned ${upstream.status}`);
    }
    if (!upstream.body) {
      throw new Error("Free AI provider returned no response body");
    }

    const decoder = new TextDecoder();
    let buffer = "";
    const reader = upstream.body.getReader();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() || "";

      for (const block of blocks) {
        for (const line of block.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload);
            const text = parsed.choices?.[0]?.delta?.content;
            if (typeof text === "string" && text) {
              writeEvent({ type: "text", text });
            }
          } catch {
            // Ignore malformed provider events and continue.
          }
        }
      }
    }

    writeEvent({ type: "done" });
  } catch (error) {
    console.error("Free AI provider error:", error);
    writeEvent({ type: "text", text: "I lost radio contact for a second. Try asking again." });
    writeEvent({ type: "done" });
  }

  res.end();
});

app.listen(port, () => {
  console.log(`Captain Sam server listening on http://localhost:${port}`);
});
