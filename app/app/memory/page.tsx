"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  Plus,
  Tag,
  Database,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useChat } from "@/hooks/use-chat";
import { storeMemory } from "@/services/memory";
import type { RetrievedMemory } from "@/types";

export default function MemoryPage() {
  const chat = useChat();
  const [addOpen, setAddOpen] = useState(false);
  const [content, setContent] = useState("");
  const [assistantReply, setAssistantReply] = useState("");
  const [storing, setStoring] = useState(false);
  const [stored, setStored] = useState<{ title: string; chunks: number } | null>(null);

  const memories = chat.retrievedMemories;

  const handleAdd = async () => {
    if (!content.trim()) return;
    setStoring(true);
    setStored(null);
    const result = await storeMemory(content, assistantReply, content.slice(0, 60));
    setStoring(false);
    if (result?.stored) {
      setStored({ title: result.title || "Memory", chunks: result.chunkCount || 0 });
      setContent("");
      setAssistantReply("");
      setTimeout(() => setStored(null), 3000);
    } else if (result) {
      setStored({ title: result.reason || "Not stored", chunks: 0 });
      setTimeout(() => setStored(null), 3000);
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Memory</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Memories retrieved from Qdrant via semantic search (Jina v4 embeddings)
            </p>
          </div>
          <Button variant="cyan" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Store Memory
          </Button>
        </div>

        {/* Info banner */}
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
          <Database className="h-5 w-5 shrink-0 text-cyan-400" />
          <div>
            <p className="text-sm font-medium">RAG Memory System</p>
            <p className="text-xs text-muted-foreground">
              Memories are stored via dashy-digest (Gemini decides importance, Jina embeds, Qdrant stores).
              Retrieved automatically during chat via dashy-flow-state.
            </p>
          </div>
        </div>

        {/* Retrieved memories from last chat */}
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Brain className="h-4 w-4" /> Retrieved Memories (Last Chat)
        </h2>
        {memories.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] py-20">
            <Brain className="mb-4 h-12 w-12 text-muted-foreground/30" />
            <p className="text-sm font-medium">No memories retrieved yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Send a message in chat to retrieve relevant memories from Qdrant
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {memories.map((m, i) => (
              <MemoryCard key={m.id} item={m} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* Add dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Store Memory</DialogTitle>
            <DialogDescription>
              Send a conversation to dashy-digest for memory storage.
              Gemini decides if it's worth remembering.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Your message
              </label>
              <Textarea
                placeholder="What do you want to remember?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Assistant reply (optional)
              </label>
              <Textarea
                placeholder="The AI's response…"
                value={assistantReply}
                onChange={(e) => setAssistantReply(e.target.value)}
                rows={3}
              />
            </div>
            {stored && (
              <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-sm">
                {stored.chunks > 0 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>Stored: {stored.title} ({stored.chunks} chunks)</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">{stored.title}</span>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Close
            </Button>
            <Button variant="cyan" onClick={handleAdd} disabled={!content.trim() || storing}>
              {storing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Storing…
                </>
              ) : (
                "Store Memory"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MemoryCard({ item, index }: { item: RetrievedMemory; index: number }) {
  const score = Math.round((item.score || 0) * 100);
  const payload = item.payload;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
    >
      <Card className="transition-all hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Database className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {payload?.title || "Memory"}
              </p>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                {payload?.text || payload?.sourceText || ""}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="cyan" className="text-[10px]">
                  {score}% match
                </Badge>
                {payload?.importance != null && (
                  <Badge variant="secondary" className="text-[10px]">
                    {Math.round(payload.importance * 100)}% important
                  </Badge>
                )}
                {payload?.tags?.map((t) => (
                  <span
                    key={t}
                    className="flex items-center gap-0.5 text-[10px] text-muted-foreground/60"
                  >
                    <Tag className="h-2.5 w-2.5" />
                    {t}
                  </span>
                ))}
                {payload?.createdAt && (
                  <span className="text-[10px] text-muted-foreground/40">
                    {new Date(payload.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}