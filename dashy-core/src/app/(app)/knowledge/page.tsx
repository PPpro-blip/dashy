'use client';

import { useState } from 'react';

const collections = [
  { id: '1', name: 'Documentation', description: 'Technical docs and guides', chunks: 156, color: '#6366f1' },
  { id: '2', name: 'Meeting Notes', description: 'Team meeting summaries', chunks: 89, color: '#22d3ee' },
  { id: '3', name: 'Codebase', description: 'Source code documentation', chunks: 234, color: '#10b981' },
  { id: '4', name: 'Research', description: 'Research papers and findings', chunks: 67, color: '#f59e0b' },
];

const recentChunks = [
  { id: '1', content: 'The authentication system uses JWT tokens with a 24-hour expiration...', source: 'Documentation', createdAt: '2 hours ago' },
  { id: '2', content: 'Qdrant vector database provides semantic search capabilities with 99.9% uptime...', source: 'Infrastructure', createdAt: '5 hours ago' },
  { id: '3', content: 'The flow-state worker orchestrates message routing, memory retrieval, and model calls...', source: 'Architecture', createdAt: '1 day ago' },
];

export default function KnowledgePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'collections' | 'chunks'>('collections');

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Knowledge Base</h1>
        <p className="text-[var(--muted-foreground)]">
          Manage your documents, embeddings, and collections
        </p>
      </div>

      {/* Search and actions */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted-foreground)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search knowledge base..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] transition-all duration-200"
          />
        </div>
        <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white font-medium hover:opacity-90 transition-all duration-200 btn-hover flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Document</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-[var(--card)] rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('collections')}
          className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
            activeTab === 'collections'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          }`}
        >
          Collections
        </button>
        <button
          onClick={() => setActiveTab('chunks')}
          className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
            activeTab === 'chunks'
              ? 'bg-[var(--primary)] text-white'
              : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          }`}
        >
          Chunks
        </button>
      </div>

      {/* Content */}
      {activeTab === 'collections' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {collections.map((collection, i) => (
            <div
              key={collection.id}
              className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl card-hover animate-fadeIn"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${collection.color}20` }}
                >
                  <svg className="w-6 h-6" style={{ color: collection.color }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <button className="p-2 rounded-lg hover:bg-[var(--secondary)] transition-colors">
                  <svg className="w-5 h-5 text-[var(--muted-foreground)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </button>
              </div>
              <h3 className="text-lg font-semibold mb-1">{collection.name}</h3>
              <p className="text-sm text-[var(--muted-foreground)] mb-4">{collection.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--muted-foreground)]">{collection.chunks} chunks</span>
                <button className="px-3 py-1.5 rounded-lg bg-[var(--secondary)] text-sm font-medium hover:bg-[var(--muted)] transition-colors">
                  View
                </button>
              </div>
            </div>
          ))}

          {/* Add new collection card */}
          <div className="p-6 bg-[var(--card)]/50 border-2 border-dashed border-[var(--border)] rounded-xl flex flex-col items-center justify-center min-h-[200px] hover:border-[var(--primary)] transition-colors cursor-pointer group">
            <div className="w-12 h-12 rounded-xl bg-[var(--secondary)] flex items-center justify-center mb-4 group-hover:bg-[var(--primary)]/10 transition-colors">
              <svg className="w-6 h-6 text-[var(--muted-foreground)] group-hover:text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <span className="text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] transition-colors">Create Collection</span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {recentChunks.map((chunk, i) => (
            <div
              key={chunk.id}
              className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl animate-fadeIn"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <p className="text-sm mb-3">{chunk.content}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-xs px-2 py-1 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]">{chunk.source}</span>
                  <span className="text-xs text-[var(--muted-foreground)]">{chunk.createdAt}</span>
                </div>
                <button className="text-xs text-[var(--primary)] hover:underline">View source</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
