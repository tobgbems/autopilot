"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Product, Tone } from "@/lib/constants";

export default function RepliesPage() {
  const [product, setProduct] = useState<Product>("JobHunch");
  const [tone, setTone] = useState<Tone>("casual");
  const [topic, setTopic] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const generate = async (isRetry = false) => {
    if (!sourceText.trim()) {
      toast.error("Please paste the tweet or thread text first.");
      return;
    }
    setLoading(true);
    setLastError(null);
    try {
      const res = await fetch("/api/replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceText, topic, product, tone }),
      });
      const data = (await res.json()) as { replyText?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to draft reply.");
      }
      setReply(data.replyText ?? "");
      toast.success(isRetry ? "Retry succeeded." : "Reply drafted.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to draft reply.";
      setLastError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Reply Drafter</CardTitle>
          <CardDescription>Twitter API is read-only. Draft, copy, and post manually on X.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Product</Label>
            <Select value={product} onValueChange={(value) => setProduct(value as Product)}>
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
            <Label>Topic or keyword (optional)</Label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. job search tips Nigeria"
            />
          </div>
          <div className="space-y-2">
            <Label>Tone</Label>
            <Select value={tone} onValueChange={(value) => setTone(value as Tone)}>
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
            <Label>Paste the tweet or thread you want to reply to (you can include replies and comments below it for more context)</Label>
            <Textarea
              rows={11}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste tweet/thread text and any useful reply context here..."
            />
          </div>
          <Button onClick={() => generate()} disabled={loading || !sourceText.trim()} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Draft Reply"}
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
          <CardTitle>Drafted Reply</CardTitle>
          <CardDescription>Edit before posting manually.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea rows={14} value={reply} onChange={(e) => setReply(e.target.value)} />
          <Button
            variant="outline"
            className="w-full"
            onClick={async () => {
              await navigator.clipboard.writeText(reply);
              toast.success("Reply copied");
            }}
            disabled={!reply}
          >
            <Copy className="h-4 w-4" /> Copy Reply
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
