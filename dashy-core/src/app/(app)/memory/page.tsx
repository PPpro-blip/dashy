'use client';

import { useState } from 'react';

interface Memory {
  id: string;
  content: string;
  importance: number;
  tags: string[];
  createdAt: Date;
  project?: string;
}

const memories: Memory[] = [
  {
    id: '1',
    content: 'User prefers code examples with TypeScript. They often ask for type-safe implementations.',
    importance: 8,
    tags: ['preference', 'coding'],
    createdAt: new Date('2024-01-15'),
    project: 'General',
  },
  {
    id: '2',
    content: 'Meeting notes: Discussed Qdrant integration. Action item: set up vector database for RAG pipeline.',
    importance: 7,
    tags: ['meeting', 'qdrant'],
    createdAt: new Date('2024-01-14'),
    project: 'DashyCore',
  },
  {
    id: '3',
    content: 'User works on multiple AI projects. Interested in agentic systems and memory management.',
    importance: 9,
    tags: ['interest', 'ai'],
    createdAt: new Date('2024-01-13'),
  },
  {
    id: '4',
    content: 'Voice settings: User prefers calm voice preset with slower speech rate.',
    importance: 6,
    tags: ['preference', 'voice'],
    createdAt: new Date('2024-01-12'),
  },
  {
    id: '5',
    content: 'Technical stack: Next.js, Tailwind, TypeScript, Qdrant, Groq, Jina embeddings.',
    importance: 8,
    tags: ['tech', 'stack'],
    createdAt: new Date('2024-01-11'),
    project: 'DashyCore',
  },
];

export default function MemoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const allTags = Array.from(new Set(memories.flatMap((m) => m.tags)));

  const filteredMemories = memories.filter((memory) => {
    const matchesSearch = memory.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = selectedTag ? memory.tags.includes(selectedTag) : true;
    return matchesSearch && matchesTag;
  });

  const getImportanceColor = (importance: number) => {
    if (importance >= 8) return 'text-[var(--destructive)]';
    if (importance >= 6) return 'text-[var(--warning)]';
    return 'text-[var(--muted-foreground)]';
  };

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Memory Bank</h1>
          <p className="text-[var(--muted-foreground)]">
            Your persistent knowledge and remembered context
          </p>
        </div>
        <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white font-medium hover:opacity-90 transition-all duration-200 btn-hover flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Memory</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <div className="text-2xl font-bold gradient-text">{memories.length}</div>
          <div className="text-sm text-[var(--muted-foreground)]">Total Memories</div>
        </div>
        <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <div className="text-2xl font-bold text-[var(--accent)]">
            {memories.filter((m) => m.importance >= 8).length}
          </div>
          <div className="text-sm text-[var(--muted-foreground)]">High Priority</div>
        </div>
        <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <div className="text-2xl font-bold text-[var(--success)]">{allTags.length}</div>
          <div className="text-sm text-[var(--muted-foreground)]">Tags</div>
        </div>
        <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <div className="text-2xl font-bold text-[var(--warning)]">2</div>
          <div className="text-sm text-[var(--muted-foreground)]">Projects</div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted-foreground)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memories..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] transition-all duration-200"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-3 rounded-xl transition-colors ${
              viewMode === 'grid' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--card)] border border-[var(--border)]'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-3 rounded-xl transition-colors ${
              viewMode === 'list' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--card)] border border-[var(--border)]'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Tags */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedTag(null)}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
            selectedTag === null
              ? 'bg-[var(--primary)] text-white'
              : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          }`}
        >
          All
        </button>
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(tag)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
              selectedTag === tag
                ? 'bg-[var(--primary)] text-white'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Memory grid/list */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMemories.map((memory, i) => (
            <div
              key={memory.id}
              className="p-5 bg-[var(--card)] border border-[var(--border)] rounded-xl card-hover animate-fadeIn"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`font-bold ${getImportanceColor(memory.importance)}`}>
                    {'★'.repeat(Math.ceil(memory.importance / 3))}
                  </span>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {memory.createdAt.toLocaleDateString()}
                  </span>
                </div>
                {memory.project && (
                  <span className="text-xs px-2 py-1 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]">
                    {memory.project}
                  </span>
                )}
              </div>
              <p className="text-sm mb-4">{memory.content}</p>
              <div className="flex flex-wrap gap-2">
                {memory.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-1 rounded bg-[var(--primary)]/10 text-[var(--primary)]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMemories.map((memory, i) => (
            <div
              key={memory.id}
              className="flex items-center gap-4 p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl animate-fadeIn"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className={`text-xl ${getImportanceColor(memory.importance)}`}>
                {'★'.repeat(Math.ceil(memory.importance / 3))}
              </div>
              <div className="flex-1">
                <p className="text-sm">{memory.content}</p>
              </div>
              <div className="flex items-center gap-3">
                {memory.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-1 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]">
                    {tag}
                  </span>
                ))}
                <span className="text-xs text-[var(--muted-foreground)]">
                  {memory.createdAt.toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredMemories.length === 0 && (
        <div className="text-center py-12">
          <svg className="w-16 h-16 mx-auto mb-4 text-[var(--muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <h3 className="text-lg font-semibold mb-2">No memories found</h3>
          <p className="text-[var(--muted-foreground)]">
            {searchQuery || selectedTag
              ? 'Try adjusting your search or filters'
              : 'Start chatting to build your memory bank'}
          </p>
        </div>
      )}
    </div>
  );
}
