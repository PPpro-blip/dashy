"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageSquare,
  FolderKanban,
  BookOpen,
  Brain,
  Mic,
  Settings,
  Plus,
  Search,
  Pin,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { Chat, User } from "@/types";
import { formatRelativeTime } from "@/lib/utils";

interface SidebarProps {
  chats: Chat[];
  currentChatId?: string;
  user: User | null;
  collapsed: boolean;
  onToggle: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { href: "/app/chat", label: "Chats", icon: MessageSquare },
  { href: "/app/projects", label: "Projects", icon: FolderKanban },
  { href: "/app/knowledge", label: "Knowledge", icon: BookOpen },
  { href: "/app/memory", label: "Memory", icon: Brain },
  { href: "/app/agents", label: "Agents", icon: Brain },
  { href: "/app/voice", label: "Voice", icon: Mic },
];

export function Sidebar({
  chats,
  currentChatId,
  user,
  collapsed,
  onToggle,
  onNewChat,
  onSelectChat,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();
  const pinned = chats.filter((c) => c.pinned);
  const recent = chats.filter((c) => !c.pinned);

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-white/[0.08] bg-[#0d1020]/85 backdrop-blur-2xl transition-all duration-300",
        collapsed ? "w-[68px]" : "w-[280px]"
      )}
    >
      {/* Header */}
      <div className="flex h-[72px] items-center gap-2 px-4">
        <Image
          src="/icon-96.png"
          alt="DashyCore"
          width={28}
          height={28}
          className="rounded-lg"
          priority
        />
        {!collapsed && (
          <span className="text-base font-semibold tracking-[-0.03em]">DashyCore</span>
        )}
        <Button
          variant="ghost"
          size="iconSm"
          className="ml-auto"
          onClick={onToggle}
          aria-label="Toggle sidebar"
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {/* New Chat */}
      <div className="px-3 pb-3">
        <Button
          variant="cyan"
          className={cn("w-full", collapsed && "px-2")}
          onClick={onNewChat}
        >
          <Plus className="h-4 w-4" />
          {!collapsed && <span>New Chat</span>}
        </Button>
      </div>

      {/* Search */}
      {!collapsed && (
        <div className="px-3 pb-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search chats…" className="pl-8" />
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="px-3">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
                collapsed && "justify-center px-2"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <Separator className="my-3" />

      {/* Chats */}
      {!collapsed && (
        <ScrollArea className="flex-1 px-3">
          {pinned.length > 0 && (
            <div className="mb-3">
              <p className="mb-1 flex items-center gap-1 px-2 text-xs font-medium text-muted-foreground">
                <Pin className="h-3 w-3" /> Pinned
              </p>
              {pinned.map((chat) => (
                <ChatItem
                  key={chat.id}
                  chat={chat}
                  active={chat.id === currentChatId}
                  onClick={() => onSelectChat(chat.id)}
                />
              ))}
            </div>
          )}

          <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Recent chats
          </p>
          {recent.length === 0 && pinned.length === 0 ? (
            <div className="px-2 py-8 text-center">
              <MessageSquare className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
              <p className="text-xs text-muted-foreground">No chats yet</p>
            </div>
          ) : (
            recent.map((chat) => (
              <ChatItem
                key={chat.id}
                chat={chat}
                active={chat.id === currentChatId}
                onClick={() => onSelectChat(chat.id)}
              />
            ))
          )}
        </ScrollArea>
      )}

      {/* Footer */}
      <div className="mt-auto border-t border-white/[0.06] p-3">
        <Link
          href="/app/settings"
          className={cn(
            "mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
            collapsed && "justify-center px-2"
          )}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>

        {!collapsed && user && (
          <div className="mt-2 flex items-center gap-2 rounded-lg bg-white/[0.03] p-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 text-xs font-semibold text-white">
              {user.avatar}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{user.name}</p>
              <p className="truncate text-[10px] text-muted-foreground">
                {user.email}
              </p>
            </div>
            <Button
              variant="ghost"
              size="iconSm"
              onClick={onLogout}
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}

function ChatItem({
  chat,
  active,
  onClick,
}: {
  chat: Chat;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "mb-1 flex w-full items-center gap-2 rounded-xl px-2.5 py-2.5 text-left text-sm transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      )}
    >
      <MessageSquare className="h-3.5 w-3.5 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{chat.title}</span>
        <span className="block text-[10px] text-muted-foreground/60">
          {formatRelativeTime(chat.createdAt)}
        </span>
      </span>
    </button>
  );
}
