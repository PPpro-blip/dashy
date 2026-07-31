'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

const initialMessages: Message[] = [
  {
    id: '1',
    role: 'assistant',
    content: "Welcome to DashyCore AI! I'm your agentic AI companion. I can help you with a wide range of tasks:\n\n• **Chat & Research** - Ask me anything, from quick questions to complex research\n• **Memory** - I remember important things across our conversations\n• **Knowledge** - I can search through your documents and knowledge base\n• **Agents** - I can delegate tasks to specialized agents\n• **Voice** - Chat with me using voice input\n\nWhat would you like to work on today?",
    timestamp: new Date(),
  },
];

const quickActions = [
  { icon: '🔍', label: 'Research', prompt: 'Help me research' },
  { icon: '📝', label: 'Write', prompt: 'Help me write' },
  { icon: '💻', label: 'Code', prompt: 'Help me with code' },
  { icon: '🧠', label: 'Brainstorm', prompt: 'Let\'s brainstorm' },
  { icon: '📊', label: 'Analyze', prompt: 'Analyze this for me' },
  { icon: '🌐', label: 'Summarize', prompt: 'Summarize this' },
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [voiceState, setVoiceState] = useState<'idle' | 'listening' | 'processing'>('idle');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm processing your request. As an agentic AI, I should:\n\n1. **Plan** - Understand your goal\n2. **Retrieve** - Check memory and knowledge\n3. **Act** - Use appropriate tools\n4. **Respond** - Provide context-aware answers\n\nThis is a demo showing the chat interface. In production, this would connect to your backend services (flow-state, digest, Qdrant, Groq/OpenRouter).",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleQuickAction = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  const handleVoice = () => {
    if (voiceState === 'idle') {
      setVoiceState('listening');
      // Simulate voice processing
      setTimeout(() => {
        setVoiceState('processing');
        setTimeout(() => {
          setVoiceState('idle');
          setInput("Tell me about the latest AI developments");
        }, 1000);
      }, 2000);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-4 animate-fadeIn ${
                message.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${
                  message.role === 'user'
                    ? 'bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] text-white'
                    : 'bg-[var(--secondary)] border border-[var(--border)]'
                }`}
              >
                {message.role === 'user' ? (
                  <span className="font-semibold">A</span>
                ) : (
                  <svg className="w-5 h-5 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                )}
              </div>

              {/* Message content */}
              <div
                className={`flex-1 max-w-2xl ${
                  message.role === 'user' ? 'text-right' : ''
                }`}
              >
                <div
                  className={`inline-block p-4 rounded-2xl text-left ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] text-white rounded-tr-md'
                      : 'bg-[var(--card)] border border-[var(--border)] rounded-tl-md'
                  }`}
                >
                  <div className="prose prose-invert prose-sm max-w-none">
                    {message.content.split('\n').map((line, i) => (
                      <p key={i} className="mb-2 last:mb-0">
                        {line.startsWith('• ') || line.startsWith('- ') ? (
                          <span className="inline-flex items-start">
                            <span className="mr-2">•</span>
                            <span>{line.slice(2)}</span>
                          </span>
                        ) : line.startsWith('**') && line.endsWith('**') ? (
                          <strong className="font-semibold">{line.slice(2, -2)}</strong>
                        ) : (
                          line
                        )}
                      </p>
                    ))}
                    {message.isStreaming && (
                      <span className="streaming-cursor inline-block w-2 h-4 bg-[var(--primary)] ml-1"></span>
                    )}
                  </div>
                </div>
                <div className={`text-xs text-[var(--muted-foreground)] mt-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex gap-4 animate-fadeIn">
              <div className="w-10 h-10 rounded-xl bg-[var(--secondary)] border border-[var(--border)] flex items-center justify-center">
                <svg className="w-5 h-5 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl rounded-tl-md p-4">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-[var(--primary)] typing-dot"></div>
                  <div className="w-2 h-2 rounded-full bg-[var(--primary)] typing-dot"></div>
                  <div className="w-2 h-2 rounded-full bg-[var(--primary)] typing-dot"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="border-t border-[var(--border)] bg-[var(--card)] p-6">
        <div className="max-w-4xl mx-auto">
          {/* Quick actions */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => handleQuickAction(action.prompt)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-sm whitespace-nowrap hover:border-[var(--primary)] transition-all duration-200"
              >
                <span>{action.icon}</span>
                <span>{action.label}</span>
              </button>
            ))}
          </div>

          {/* Input form */}
          <form onSubmit={handleSubmit} className="relative">
            <div className="relative flex items-end gap-3">
              {/* Voice button */}
              <button
                type="button"
                onClick={handleVoice}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  voiceState === 'listening'
                    ? 'bg-[var(--accent)] text-white voice-listening'
                    : voiceState === 'processing'
                    ? 'bg-[var(--warning)] text-white'
                    : 'bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                {voiceState === 'listening' ? (
                  <div className="flex gap-0.5">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-white rounded waveform-bar"
                        style={{ animationDelay: `${i * 0.1}s` }}
                      ></div>
                    ))}
                  </div>
                ) : voiceState === 'processing' ? (
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                )}
              </button>

              {/* Text input */}
              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  placeholder="Message DashyCore AI..."
                  rows={1}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-[var(--input)] border border-[var(--border)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] resize-none transition-all duration-200"
                  style={{ minHeight: '48px', maxHeight: '200px' }}
                />
              </div>

              {/* Send button */}
              <button
                type="submit"
                disabled={!input.trim()}
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] text-white flex items-center justify-center transition-all duration-200 btn-hover disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>

            {/* Voice state indicator */}
            {voiceState !== 'idle' && (
              <div className="absolute -top-10 left-0 right-0 flex justify-center animate-fadeIn">
                <div className="px-4 py-2 rounded-full bg-[var(--card)] border border-[var(--border)] text-sm flex items-center gap-2">
                  {voiceState === 'listening' && (
                    <>
                      <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse"></div>
                      <span>Listening...</span>
                    </>
                  )}
                  {voiceState === 'processing' && (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      <span>Processing...</span>
                    </>
                  )}
                </div>
              </div>
            )}
          </form>

          {/* Helper text */}
          <p className="text-xs text-[var(--muted-foreground)] text-center mt-3">
            Press Enter to send, Shift + Enter for new line. Use ⌘K for shortcuts.
          </p>
        </div>
      </div>
    </div>
  );
}
