"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { RightDrawer } from "@/components/layout/right-drawer";
import { useChat } from "@/hooks/use-chat";
import { useUser } from "@/hooks/use-user";
import { useModel } from "@/hooks/use-model";
import { useSettings } from "@/hooks/use-settings";
import { useVoice } from "@/hooks/use-voice";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [thinkingEnabled, setThinkingEnabled] = useState(true);

  const { user, logout } = useUser();
  const { model, changeModel } = useModel();
  const { settings } = useSettings();
  const chat = useChat();

  const voice = useVoice({
    enabled: settings.voiceEnabled,
    ttsEnabled: settings.ttsEnabled,
    ttsVoice: settings.ttsVoice,
    speechRate: settings.speechRate,
    onTranscript: (text) => {
      // Voice transcript handling is wired in the chat page
    },
  });

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar
          chats={chat.chats}
          currentChatId={chat.currentChatId ?? undefined}
          user={user}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((v) => !v)}
          onNewChat={chat.newChat}
          onSelectChat={chat.selectChat}
          onLogout={handleLogout}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            title="DashyCore"
            breadcrumb="Workspace"
            model={model}
            onModelChange={changeModel}
            thinking={thinkingEnabled}
            onThinkingToggle={() => setThinkingEnabled((v) => !v)}
            onVoiceClick={voice.toggleListening}
            onDrawerToggle={() => setDrawerOpen((v) => !v)}
            user={user}
          />
          <main className="flex-1 overflow-hidden">{children}</main>
        </div>

        <RightDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          memories={chat.retrievedMemories}
          sources={chat.sources}
          thinking={chat.thinking}
          agentSteps={chat.agentSteps}
          context=""
        />
      </div>
    </TooltipProvider>
  );
}