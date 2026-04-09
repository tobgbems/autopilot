"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ContentType, Product, Tone } from "@/lib/constants";

type Generated = {
  content: string;
  imageUrl: string | null;
  platform: string | null;
};

export default function GeneratePage() {
  const [product, setProduct] = useState<Product>("JobHunch");
  const [contentType, setContentType] = useState<ContentType>("tweet");
  const [tone, setTone] = useState<Tone>("professional");
  const [context, setContext] = useState("");
  const [generateImage, setGenerateImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<Generated | null>(null);

  const generate = async (isRetry = false) => {
    setLoading(true);
    setLastError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product, contentType, tone, context, generateImage }),
      });
      const data = (await res.json()) as Generated & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Content generation failed.");
      }
      setGenerated(data);
      toast.success(isRetry ? "Retry succeeded." : "Content generated.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Content generation failed.";
      setLastError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const save = async (status: "draft" | "approved") => {
    if (!generated) return;
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product,
          type: contentType,
          platform: generated.platform,
          content: generated.content,
          image_url: generated.imageUrl,
          status,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save content.");
      }
      toast.success(status === "draft" ? "Saved as draft" : "Marked as approved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save content.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Content Generator</CardTitle>
          <CardDescription>Generate on-brand posts and newsletters with GPT-4o.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Product</Label>
            <Select value={product} onValueChange={(v) => setProduct(v as Product)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="JobHunch">JobHunch</SelectItem>
                <SelectItem value="Renwize">Renwize</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Content Type</Label>
            <Select value={contentType} onValueChange={(v) => setContentType(v as ContentType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tweet">Tweet</SelectItem>
                <SelectItem value="tweet thread">Tweet Thread</SelectItem>
                <SelectItem value="newsletter">Newsletter</SelectItem>
                <SelectItem value="review request">Review Request</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Tone</Label>
            <Select value={tone} onValueChange={(v) => setTone(v as Tone)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="witty">Witty</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Optional Context</Label>
            <Input
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="e.g. JobHunch now has 500+ company reviews"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-primary"
              checked={generateImage}
              onChange={(e) => setGenerateImage(e.target.checked)}
            />
            Generate image with this content
          </label>
          <Button onClick={() => generate()} disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate Content"}
          </Button>
          {lastError ? (
            <Button variant="outline" onClick={() => generate(true)} disabled={loading}>
              <RefreshCw className="h-4 w-4" /> Retry OpenAI Request
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>Editable before saving to queue.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            rows={12}
            value={generated?.content ?? ""}
            onChange={(e) => setGenerated((prev) => (prev ? { ...prev, content: e.target.value } : prev))}
            placeholder="Generated content appears here..."
          />
          {generated?.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={generated.imageUrl} alt="Generated visual" className="rounded-md border w-full max-h-80 object-cover" />
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => save("draft")} disabled={!generated}>
              Save as Draft
            </Button>
            <Button onClick={() => save("approved")} disabled={!generated}>
              Mark as Approved
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
