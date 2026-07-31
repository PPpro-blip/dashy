'use client';

import { useState } from 'react';

interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  chatCount: number;
  lastActive: Date;
}

const projects: Project[] = [
  {
    id: '1',
    name: 'DashyCore AI',
    description: 'Building the agentic AI workspace',
    color: '#6366f1',
    chatCount: 47,
    lastActive: new Date(),
  },
  {
    id: '2',
    name: 'Personal',
    description: 'Notes, ideas, and personal research',
    color: '#22d3ee',
    chatCount: 23,
    lastActive: new Date(Date.now() - 86400000),
  },
  {
    id: '3',
    name: 'Work Projects',
    description: 'Work-related conversations and docs',
    color: '#10b981',
    chatCount: 89,
    lastActive: new Date(Date.now() - 172800000),
  },
  {
    id: '4',
    name: 'Learning',
    description: 'Study notes and skill development',
    color: '#f59e0b',
    chatCount: 15,
    lastActive: new Date(Date.now() - 604800000),
  },
];

export default function ProjectsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Projects</h1>
          <p className="text-[var(--muted-foreground)]">
            Organize your conversations into separate workspaces
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white font-medium hover:opacity-90 transition-all duration-200 btn-hover flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Project</span>
        </button>
      </div>

      {/* Projects grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((project, i) => (
          <div
            key={project.id}
            className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl card-hover animate-fadeIn cursor-pointer group"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: `${project.color}20` }}
              >
                <div
                  className="w-8 h-8 rounded-lg"
                  style={{ backgroundColor: project.color }}
                ></div>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-lg font-semibold group-hover:text-[var(--primary)] transition-colors">
                    {project.name}
                  </h3>
                  <button className="p-2 rounded-lg hover:bg-[var(--secondary)] opacity-0 group-hover:opacity-100 transition-all">
                    <svg className="w-4 h-4 text-[var(--muted-foreground)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </button>
                </div>
                <p className="text-sm text-[var(--muted-foreground)] mb-4">{project.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="text-[var(--muted-foreground)]">
                      <span className="font-medium text-[var(--foreground)]">{project.chatCount}</span> chats
                    </span>
                    <span className="text-[var(--muted-foreground)]">
                      Active {getTimeAgo(project.lastActive)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Create new card */}
        <div
          onClick={() => setShowCreateModal(true)}
          className="p-6 bg-[var(--card)]/50 border-2 border-dashed border-[var(--border)] rounded-xl flex flex-col items-center justify-center min-h-[180px] hover:border-[var(--primary)] transition-colors cursor-pointer group"
        >
          <div className="w-14 h-14 rounded-xl bg-[var(--secondary)] flex items-center justify-center mb-4 group-hover:bg-[var(--primary)]/10 transition-colors">
            <svg className="w-7 h-7 text-[var(--muted-foreground)] group-hover:text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <span className="text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] font-medium transition-colors">
            Create New Project
          </span>
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-6">Create New Project</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Project Name</label>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="My awesome project"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--input)] border border-[var(--border)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] transition-all duration-200"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  placeholder="What's this project about?"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--input)] border border-[var(--border)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] transition-all duration-200 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Color</label>
                <div className="flex gap-3">
                  {['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#ef4444', '#ec4899'].map((color) => (
                    <button
                      key={color}
                      className="w-10 h-10 rounded-xl transition-transform hover:scale-110"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 py-3 rounded-xl bg-[var(--secondary)] font-medium hover:bg-[var(--muted)] transition-colors"
              >
                Cancel
              </button>
              <button className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white font-medium hover:opacity-90 transition-all duration-200">
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
