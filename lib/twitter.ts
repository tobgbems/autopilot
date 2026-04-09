import { TwitterApi } from "twitter-api-v2";

const appKey = process.env.TWITTER_API_KEY;
const appSecret = process.env.TWITTER_API_SECRET;
const accessToken = process.env.TWITTER_ACCESS_TOKEN;
const accessSecret = process.env.TWITTER_ACCESS_SECRET;

if (!appKey || !appSecret || !accessToken || !accessSecret) {
  throw new Error("Missing Twitter API credentials.");
}

export const twitterClient = new TwitterApi({
  appKey,
  appSecret,
  accessToken,
  accessSecret,
});
