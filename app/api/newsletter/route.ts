import { NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { PRODUCT_CONTEXT } from "@/lib/constants";
import { sendMailerLiteCampaign } from "@/lib/mailerlite";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body as { action: "generate" | "send" };

    if (action === "generate") {
      const { product, subject, bullets } = body as {
        product: "JobHunch" | "Renwize";
        subject: string;
        bullets: string;
      };

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content: `Write newsletter copy. ${PRODUCT_CONTEXT} Do not use em dashes. Do not use emojis.`,
          },
          {
            role: "user",
            content: `Product: ${product}\nSubject: ${subject}\nTopics to cover:\n${bullets}\n\nWrite a warm, engaging newsletter for Nigerian/African users. Do not use em dashes or emojis.`,
          },
        ],
      });

      return NextResponse.json({
        body: completion.choices[0]?.message?.content ?? "",
      });
    }

    const { product, subject, newsletterBody } = body as {
      product: "JobHunch" | "Renwize";
      subject: string;
      newsletterBody: string;
    };

    const groupId =
      product === "JobHunch"
        ? process.env.MAILERLITE_JOBHUNCH_GROUP_ID
        : process.env.MAILERLITE_RENWIZE_GROUP_ID;

    if (!groupId) {
      return NextResponse.json({ error: "Missing MailerLite group ID." }, { status: 400 });
    }

    await sendMailerLiteCampaign({
      groupId,
      subject,
      body: newsletterBody,
      name: `${product} newsletter ${new Date().toISOString()}`,
    });

    const { error } = await supabase.from("newsletters").insert({
      product,
      subject,
      body: newsletterBody,
      sent_at: new Date().toISOString(),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Newsletter request failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
