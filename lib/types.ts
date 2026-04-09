import type { ContentStatus, ContentType, Product } from "./constants";

export type ContentQueueItem = {
  id: string;
  product: Product;
  type: ContentType;
  platform: string | null;
  content: string;
  image_url: string | null;
  status: ContentStatus;
  scheduled_at: string | null;
  created_at: string;
};

export type NewsletterItem = {
  id: string;
  product: Product;
  subject: string;
  body: string;
  sent_at: string | null;
  created_at: string;
};
