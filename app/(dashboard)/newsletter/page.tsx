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
import type { Product } from "@/lib/constants";

export default function NewsletterPage() {
  const [product, setProduct] = useState<Product>("JobHunch");
  const [subject, setSubject] = useState("");
  const [bullets, setBullets] = useState("");
  const [body, setBody] = useState("");
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastGenerateError, setLastGenerateError] = useState<string | null>(null);

  const generate = async (isRetry = false) => {
    setGenerating(true);
    setLastGenerateError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate", product, subject, bullets }),
      });
      const data = (await res.json()) as { body?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to generate newsletter.");
      }
      setBody(data.body ?? "");
      toast.success(isRetry ? "Retry succeeded." : "Newsletter generated.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate newsletter.";
      setLastGenerateError(message);
      toast.error(message);
    } finally {
      setGenerating(false);
    }
  };

  const send = async () => {
    setSending(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", product, subject, newsletterBody: body }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to send newsletter.");
      }
      toast.success("Newsletter sent and saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send newsletter.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Newsletter Writer</CardTitle>
          <CardDescription>Create and send weekly newsletters with product-aware copy.</CardDescription>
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
            <Label>Subject Line</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="This week at JobHunch..." />
          </div>
          <div className="space-y-2">
            <Label>Weekly Bullet Points</Label>
            <Textarea
              value={bullets}
              onChange={(e) => setBullets(e.target.value)}
              rows={8}
              placeholder="- New feature\n- Customer story\n- Practical tips"
            />
          </div>
          <Button onClick={() => generate()} disabled={generating || !subject || !bullets} className="w-full">
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate Newsletter"}
          </Button>
          {lastGenerateError ? (
            <Button variant="outline" onClick={() => generate(true)} disabled={generating}>
              <RefreshCw className="h-4 w-4" /> Retry OpenAI Request
            </Button>
          ) : null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Preview & Edit</CardTitle>
          <CardDescription>Review before sending to MailerLite.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea rows={16} value={body} onChange={(e) => setBody(e.target.value)} />
          <Button onClick={send} disabled={sending || !body || !subject} className="w-full">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send via MailerLite"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
