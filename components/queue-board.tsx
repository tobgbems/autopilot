"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNow, isThisWeek } from "date-fns";
import { Edit, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ProductBadge } from "@/components/product-badge";
import type { ContentStatus, Product } from "@/lib/constants";
import type { ContentQueueItem } from "@/lib/types";

export function QueueBoard() {
  const [items, setItems] = useState<ContentQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [productFilter, setProductFilter] = useState<"all" | Product>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>("all");

  const loadItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (productFilter !== "all") params.set("product", productFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await fetch(`/api/content?${params.toString()}`);
      const data = (await res.json()) as ContentQueueItem[] | { error?: string };
      if (!res.ok || !Array.isArray(data)) {
        const message = !Array.isArray(data) ? data.error ?? "Failed to load queue." : "Failed to load queue.";
        throw new Error(message);
      }
      setItems(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load queue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productFilter, statusFilter]);

  const stats = useMemo(() => {
    return {
      drafts: items.filter((x) => x.status === "draft").length,
      approved: items.filter((x) => x.status === "approved").length,
      postedThisWeek: items.filter((x) => x.status === "posted" && isThisWeek(new Date(x.created_at))).length,
    };
  }, [items]);

  const grouped = useMemo(
    () => ({
      draft: items.filter((x) => x.status === "draft"),
      approved: items.filter((x) => x.status === "approved"),
      posted: items.filter((x) => x.status === "posted"),
    }),
    [items],
  );

  const markPosted = async (id: string) => {
    const previous = items;
    setItems((curr) => curr.map((item) => (item.id === id ? { ...item, status: "posted" } : item)));
    try {
      const res = await fetch(`/api/content/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "posted" }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to mark as posted.");
      }
      toast.success("Marked as posted");
    } catch (error) {
      setItems(previous);
      toast.error(error instanceof Error ? error.message : "Failed to mark as posted.");
    }
  };

  const removeItem = async (id: string) => {
    const previous = items;
    setItems((curr) => curr.filter((item) => item.id !== id));
    try {
      const res = await fetch(`/api/content/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to delete item.");
      }
      toast.success("Deleted item");
    } catch (error) {
      setItems(previous);
      toast.error(error instanceof Error ? error.message : "Failed to delete item.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Content Queue</h1>
          <p className="text-muted-foreground">Track drafts, approvals, and published content.</p>
        </div>
        <div className="flex gap-2">
          <Select value={productFilter} onValueChange={(v) => setProductFilter(v as "all" | Product)}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Filter by product" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Products</SelectItem>
              <SelectItem value="JobHunch">JobHunch</SelectItem>
              <SelectItem value="Renwize">Renwize</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as "all" | ContentStatus)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="posted">Posted</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <StatCard label="Total Drafts" value={stats.drafts} />
        <StatCard label="Approved Items" value={stats.approved} />
        <StatCard label="Posted This Week" value={stats.postedThisWeek} />
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading content queue...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Column
            title="Draft"
            items={grouped.draft}
            onMarkPosted={markPosted}
            onDelete={removeItem}
            onUpdateItem={(updated) => setItems((curr) => curr.map((x) => (x.id === updated.id ? updated : x)))}
            onReload={loadItems}
          />
          <Column
            title="Approved"
            items={grouped.approved}
            onMarkPosted={markPosted}
            onDelete={removeItem}
            onUpdateItem={(updated) => setItems((curr) => curr.map((x) => (x.id === updated.id ? updated : x)))}
            onReload={loadItems}
          />
          <Column
            title="Posted"
            items={grouped.posted}
            onMarkPosted={markPosted}
            onDelete={removeItem}
            onUpdateItem={(updated) => setItems((curr) => curr.map((x) => (x.id === updated.id ? updated : x)))}
            onReload={loadItems}
          />
        </div>
      )}
    </div>
  );
}

function Column({
  title,
  items,
  onMarkPosted,
  onDelete,
  onUpdateItem,
  onReload,
}: {
  title: string;
  items: ContentQueueItem[];
  onMarkPosted: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpdateItem: (item: ContentQueueItem) => void;
  onReload: () => Promise<void>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{items.length} item(s)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => (
          <Card key={item.id} className="shadow-none">
            <CardContent className="pt-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <ProductBadge product={item.product} />
                <Badge variant="secondary">{item.type}</Badge>
              </div>
              <p className="text-sm whitespace-pre-wrap line-clamp-5">{item.content}</p>
              {item.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image_url} alt="Generated creative" className="rounded-md border w-full h-40 object-cover" />
              ) : null}
              <p className="text-xs text-muted-foreground">
                Created {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
              </p>
              <div className="flex items-center gap-2">
                <EditDialog item={item} onSaved={onReload} onUpdateItem={onUpdateItem} />
                {item.status !== "posted" ? (
                  <Button size="sm" variant="outline" onClick={() => onMarkPosted(item.id)}>
                    Mark as Posted
                  </Button>
                ) : null}
                <Button size="icon" variant="destructive" onClick={() => onDelete(item.id)} aria-label="Delete content">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {items.length === 0 ? <p className="text-sm text-muted-foreground">No content in this group.</p> : null}
      </CardContent>
    </Card>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle>{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}

function EditDialog({
  item,
  onSaved,
  onUpdateItem,
}: {
  item: ContentQueueItem;
  onSaved: () => Promise<void>;
  onUpdateItem: (item: ContentQueueItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState(item.content);
  const [status, setStatus] = useState<ContentStatus>(item.status);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const previous = item;
    onUpdateItem({ ...item, content, status });
    try {
      const res = await fetch(`/api/content/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, status }),
      });
      const data = (await res.json()) as ContentQueueItem | { error?: string };
      if (!res.ok || "error" in data) {
        const message = "error" in data ? data.error ?? "Failed to update item." : "Failed to update item.";
        throw new Error(message);
      }
      onUpdateItem(data as ContentQueueItem);
      setOpen(false);
      toast.success("Item updated");
      onSaved();
    } catch (error) {
      onUpdateItem(previous);
      toast.error(error instanceof Error ? error.message : "Failed to update item.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" variant="outline">
            <Edit className="h-4 w-4" />
            Edit
          </Button>
        }
      >
        Edit
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Queue Item</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor={`content-${item.id}`}>Content</Label>
            <Textarea id={`content-${item.id}`} rows={8} value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as ContentStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="posted">Posted</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Input value={item.type} disabled />
          <Button disabled={saving} onClick={save} className="w-full">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
