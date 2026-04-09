const MAILERLITE_BASE_URL = "https://connect.mailerlite.com/api";

export async function sendMailerLiteCampaign(params: {
  groupId: string;
  subject: string;
  body: string;
  name: string;
}) {
  const apiKey = process.env.MAILERLITE_API_KEY;
  if (!apiKey) {
    throw new Error("Missing MAILERLITE_API_KEY.");
  }

  const campaignRes = await fetch(`${MAILERLITE_BASE_URL}/campaigns`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      name: params.name,
      type: "regular",
      emails: [
        {
          subject: params.subject,
          from_name: "Tobi @ AutoPilot",
          content: params.body,
        },
      ],
      groups: [params.groupId],
    }),
  });

  if (!campaignRes.ok) {
    const text = await campaignRes.text();
    throw new Error(`MailerLite campaign create failed: ${text}`);
  }

  const campaignJson = (await campaignRes.json()) as { data?: { id?: string } };
  const campaignId = campaignJson.data?.id;
  if (!campaignId) {
    throw new Error("MailerLite did not return campaign ID.");
  }

  const sendRes = await fetch(`${MAILERLITE_BASE_URL}/campaigns/${campaignId}/schedule`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ delivery: "instant" }),
  });

  if (!sendRes.ok) {
    const text = await sendRes.text();
    throw new Error(`MailerLite send failed: ${text}`);
  }
}
