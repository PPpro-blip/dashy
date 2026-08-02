"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Upload,
  FileText,
  FileType,
  Globe,
  Trash2,
  Layers,
  CheckCircle2,
  Loader2,
  Database,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  getKnowledgeItems,
  addKnowledgeItem,
  deleteKnowledgeItem,
  getKnowledgeStats,
} from "@/services/knowledge";
import { formatBytes, formatRelativeTime } from "@/lib/utils";
import type { KnowledgeItem } from "@/types";

const TYPE_ICONS = {
  pdf: FileText,
  markdown: FileType,
  txt: FileType,
  website: Globe,
};

const TYPE_LABELS = {
  pdf: "PDF",
  markdown: "Markdown",
  txt: "TXT",
  website: "Website",
};

export default function KnowledgePage() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [stats, setStats] = useState({ total: 0, ready: 0, processing: 0, totalChunks: 0 });
  const [uploadOpen, setUploadOpen] = useState(false);
  const [websiteOpen, setWebsiteOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [selected, setSelected] = useState<KnowledgeItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => {
    setItems(getKnowledgeItems());
    setStats(getKnowledgeStats());
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 2000);
    return () => clearInterval(interval);
  }, [refresh]);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((f) => {
      const type: KnowledgeItem["type"] = f.name.endsWith(".pdf")
        ? "pdf"
        : f.name.endsWith(".md")
        ? "markdown"
        : "txt";
      addKnowledgeItem(f.name, type, f.size);
    });
    e.target.value = "";
    setUploadOpen(false);
    setTimeout(refresh, 100);
  };

  const handleWebsite = () => {
    if (!url.trim()) return;
    addKnowledgeItem(url.trim(), "website", 0);
    setUrl("");
    setWebsiteOpen(false);
    setTimeout(refresh, 100);
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Knowledge</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Ingest documents and websites for semantic search
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setWebsiteOpen(true)}>
              <Globe className="h-4 w-4" />
              Website
            </Button>
            <Button variant="cyan" onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4" />
              Upload
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard icon={Database} label="Documents" value={stats.total} />
          <StatCard icon={CheckCircle2} label="Ready" value={stats.ready} />
          <StatCard icon={Loader2} label="Processing" value={stats.processing} />
          <StatCard icon={Layers} label="Chunks" value={stats.totalChunks} />
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] py-20">
            <BookOpen className="mb-4 h-12 w-12 text-muted-foreground/30" />
            <p className="text-sm font-medium">No knowledge yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Upload PDFs, Markdown, TXT files, or ingest websites
            </p>
            <Button variant="cyan" className="mt-4" onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4" />
              Upload Document
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, i) => {
              const Icon = TYPE_ICONS[item.type];
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Card
                    className="group cursor-pointer transition-all hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/5"
                    onClick={() => setSelected(item)}
                  >
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <Icon className="h-5 w-5 text-cyan-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {TYPE_LABELS[item.type]} · {formatBytes(item.size)} ·{" "}
                          {formatRelativeTime(item.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.status === "processing" ? (
                          <Badge variant="warning" className="gap-1">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Processing
                          </Badge>
                        ) : (
                          <Badge variant="success" className="gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            {item.chunks} chunks
                          </Badge>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteKnowledgeItem(item.id);
                            refresh();
                          }}
                          className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Documents</DialogTitle>
            <DialogDescription>
              Support PDF, Markdown, and TXT files
            </DialogDescription>
          </DialogHeader>
          <div
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/[0.1] py-12 transition-colors hover:border-cyan-500/40"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">Click to upload</p>
            <p className="mt-1 text-xs text-muted-foreground">
              PDF · Markdown · TXT
            </p>
          </div>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept=".pdf,.md,.txt"
            className="hidden"
            onChange={handleFiles}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Website dialog */}
      <Dialog open={websiteOpen} onOpenChange={setWebsiteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ingest Website</DialogTitle>
            <DialogDescription>
              Enter a URL to ingest its content into your knowledge base
            </DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="pl-9"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setWebsiteOpen(false)}>
              Cancel
            </Button>
            <Button variant="cyan" onClick={handleWebsite} disabled={!url.trim()}>
              Ingest
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
            <DialogDescription>
              {selected && TYPE_LABELS[selected.type]} · {selected && formatBytes(selected.size)}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  Chunk Viewer
                </p>
                <div className="space-y-2">
                  {Array.from({ length: Math.min(selected.chunks, 5) }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-lg bg-white/[0.03] p-3 text-xs text-muted-foreground"
                    >
                      <span className="mb-1 block text-[10px] font-medium text-cyan-400">
                        Chunk {i + 1}
                      </span>
                      <span className="line-clamp-2">
                        {selected.title} — content chunk {i + 1} of {selected.chunks}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <span className="text-xs text-muted-foreground">Total chunks</span>
                <Badge variant="cyan">{selected.chunks}</Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Database;
  label: string;
  value: number;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-4 w-4 text-cyan-400" />
        </div>
        <div>
          <p className="text-xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}