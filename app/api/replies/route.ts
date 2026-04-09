/*
-- Run this in Supabase SQL Editor before using the Reply Drafter module
create table replies (
  id uuid default gen_random_uuid() primary key,
  source_url text,
  source_text text,
  product text,
  reply_text text,
  created_at timestamp with time zone default now()
);
*/

import { NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { PRODUCT_CONTEXT } from "@/lib/constants";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sourceText, topic, product, tone } = body as {
      sourceText: string;
      topic?: string;
      product?: "JobHunch" | "Renwize";
      tone?: "professional" | "casual" | "witty";
    };
    const selectedProduct = product === "Renwize" ? "Renwize" : "JobHunch";
    const selectedTone = tone === "professional" || tone === "witty" ? tone : "casual";
    const cleanSourceText = sourceText?.trim() ?? "";
    if (!cleanSourceText) {
      return NextResponse.json({ error: "Please paste the tweet or thread text first." }, { status: 400 });
    }

    const prompt = `You are drafting a reply for ${selectedProduct}.
Write one concise and helpful reply for X/Twitter that adds real value to the conversation.
Keep the reply within 240 characters.
Tone: ${selectedTone}.
Do not force mention of ${selectedProduct}; only mention it if it naturally fits.
Do not use emojis.
Do not use em dashes.

Optional topic context from user:
${topic?.trim() || "None provided"}

Post text:
${cleanSourceText}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a thoughtful community manager. ${PRODUCT_CONTEXT} Never use em dashes or emojis in generated text.`,
        },
        { role: "user", content: prompt },
      ],
    });

    const replyText = completion.choices[0]?.message?.content ?? "";

    const { error } = await supabase.from("replies").insert({
      source_url: null,
      source_text: cleanSourceText,
      product: selectedProduct,
      reply_text: replyText,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ sourceText: cleanSourceText, replyText, product: selectedProduct });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to draft reply.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
