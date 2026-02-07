import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export async function POST() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing Anthropic API key" }, { status: 500 });
  }

  const client = new Anthropic({ apiKey });

  const prompt = "Покажи вдохновляющую цитату (200-300 символов) про св. влкмч. Елизавету Федоровну. Цитата должна быть достаточно длинной для 2-3 строк. Только цитату, без комментариев.";

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 300,
      messages: [
        { role: "user", content: prompt },
      ],
    });

    const block = message.content[0];
    const quote = block.type === "text" ? block.text.trim() : "No quote found.";
    return NextResponse.json({ quote });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
