export type Product = "JobHunch" | "Renwize";
export type ContentType = "tweet" | "tweet thread" | "newsletter" | "review request";
export type Tone = "professional" | "casual" | "witty";
export type ContentStatus = "draft" | "approved" | "posted";

export const PRODUCTS: Record<
  Product,
  { color: string; audience: string; website: string }
> = {
  JobHunch: {
    color: "#27AE60",
    audience: "Nigerian/African job seekers and professionals",
    website: "https://thejobhunch.com",
  },
  Renwize: {
    color: "#1FA168",
    audience: "Nigerian/African tech users, freelancers, and SMB owners",
    website: "https://www.renwize.com",
  },
};

export const PRODUCT_CONTEXT = `
This app generates marketing content for two SaaS products built for African (primarily Nigerian) users.

JobHunch (https://thejobhunch.com):
- Helps professionals in Nigeria and Africa discover honest workplace reviews, browse vetted jobs, and track job applications in one place.
- Think Glassdoor + job board for the African market.
- Key features: company reviews with ratings, curated job board, application tracker.
- Brand colors: Green #27AE60, Gold #F5A623.
- Audience: Nigerian/African job seekers and professionals.

Renwize (https://www.renwize.com):
- Subscription reminder SaaS for tracking app subscriptions and receiving reminders 3 days before renewal.
- Solves forgotten subscriptions draining accounts.
- Plans: Free, Pro (NGN 2,000/month or NGN 20,000/year).
- Brand colors: Sea Green #1FA168, Midnight Blue #1E254A.
- Audience: Nigerian/African tech users, freelancers, and small business owners using multiple SaaS tools.

Builder persona:
- Tobi Gbemisola, based in Lagos, Nigeria.
- Content must feel culturally relevant and natural for Nigerian/African audiences.
`;
