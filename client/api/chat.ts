import { captainSystemPrompt, createAircraftContext } from "./_systemPrompt.js";

type ChatMessage = { role: "user" | "assistant"; content: string };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export async function POST(request: Request) {
  let body: { messages?: ChatMessage[]; flightType?: unknown };
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Invalid JSON body." });
  }

  const messages = body.messages;
  const flightType = typeof body.flightType === "string" ? body.flightType.trim() : "";

  if (!Array.isArray(messages)) return json(400, { error: "Messages must be an array." });
  if (messages.length > 30) return json(400, { error: "Please keep the request to 30 messages or fewer." });
  if (messages.some((m) => !m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string")) {
    return json(400, { error: "Each message must have a valid role and text content." });
  }
  if (messages.some((m) => m.content.length > 2000)) {
    return json(400, { error: "Each message must be 2,000 characters or fewer." });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const writeEvent = (data: unknown) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));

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

        if (!upstream.ok) throw new Error(`Free AI provider returned ${upstream.status}`);
        if (!upstream.body) throw new Error("Free AI provider returned no response body");

        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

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
                const text = JSON.parse(payload).choices?.[0]?.delta?.content;
                if (typeof text === "string" && text) writeEvent({ type: "text", text });
              } catch {
                // Skip malformed provider events.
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
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}