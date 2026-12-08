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
      model: "claude-sonnet-5-5",
      // Sonnet 5.5 thinks by default and thinking tokens count toward max_tokens,
      // so leave headroom; low effort keeps a short quote fast and cheap.
      max_tokens: 4000,
      output_config: { effort: "low" },
      messages: [
        { role: "user", content: prompt },
      ],
    });

    if (message.stop_reason === "refusal") {
      return NextResponse.json({ error: "The model declined to generate a quote." }, { status: 502 });
    }

    // content[0] may be a thinking block now — pick the text block explicitly.
    const textBlock = message.content.find((b) => b.type === "text");
    const quote = textBlock ? textBlock.text.trim() : "No quote found.";
    return NextResponse.json({ quote });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
