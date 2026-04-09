import { NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { PRODUCT_CONTEXT, PRODUCTS } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { product, contentType, tone, context, generateImage } = body as {
      product: "JobHunch" | "Renwize";
      contentType: "tweet" | "tweet thread" | "newsletter" | "review request";
      tone: "professional" | "casual" | "witty";
      context?: string;
      generateImage?: boolean;
    };

    const systemPrompt = `You are an expert marketing copywriter.
${PRODUCT_CONTEXT}
Write for ${product} and keep language natural for Nigerian/African users.
Tone: ${tone}.
Content type: ${contentType}.
Do not use em dashes.
Do not use emojis.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.8,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Generate a ${contentType} for ${product}. Additional context: ${context ?? "None provided."}
Output must not include em dashes or emojis.`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    let imageUrl: string | null = null;

    if (generateImage && (contentType === "tweet" || contentType === "tweet thread")) {
      const imagePrompt = `Create a clean social media image for ${product} targeting Nigerian and African tech audiences.
Use brand colors: ${product === "JobHunch" ? "#27AE60 and #F5A623" : "#1FA168 and #1E254A"}.
Theme should align with this copy: ${content}
If any text appears in the image, do not use em dashes or emojis.`;

      const imageRes = await openai.images.generate({
        model: "dall-e-3",
        prompt: imagePrompt,
        size: "1024x1024",
        quality: "standard",
      });

      imageUrl = imageRes.data?.[0]?.url ?? null;
    }

    return NextResponse.json({
      content,
      imageUrl,
      platform: contentType.includes("tweet") ? "x" : null,
      productColor: PRODUCTS[product].color,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate content.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
