'use client';

import { useState } from 'react';

interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  source: string;
  message: string;
}

interface WorkerHealth {
  name: string;
  status: 'healthy' | 'busy' | 'error';
  lastPing: Date;
  requests: number;
}

const logs: LogEntry[] = [
  { id: '1', timestamp: new Date(), level: 'info', source: 'flow-state', message: 'Message received: "Hello, how are you?"' },
  { id: '2', timestamp: new Date(), level: 'debug', source: 'flow-state', message: 'Embedding request sent to Jina' },
  { id: '3', timestamp: new Date(), level: 'info', source: 'qdrant', message: 'Vector search completed: 5 results' },
  { id: '4', timestamp: new Date(), level: 'info', source: 'flow-state', message: 'Context built: 3 memory hits retrieved' },
  { id: '5', timestamp: new Date(), level: 'debug', source: 'groq', message: 'Request sent to Llama 3.1 70B' },
  { id: '6', timestamp: new Date(), level: 'warn', source: 'digest', message: 'Memory chunk exceeds optimal size (2048 tokens)' },
  { id: '7', timestamp: new Date(), level: 'info', source: 'flow-state', message: 'Response stream started' },
  { id: '8', timestamp: new Date(), level: 'info', source: 'digest', message: 'New memory created: importance=7' },
];

const workers: WorkerHealth[] = [
  { name: 'dashy-flow-state', status: 'healthy', lastPing: new Date(), requests: 1247 },
  { name: 'dashy-digest', status: 'healthy', lastPing: new Date(), requests: 892 },
  { name: 'dashy-voice', status: 'busy', lastPing: new Date(Date.now() - 5000), requests: 156 },
  { name: 'qdrant', status: 'healthy', lastPing: new Date(), requests: 3421 },
  { name: 'jina-embedder', status: 'healthy', lastPing: new Date(), requests: 2156 },
];

const routingLogs = [
  { time: '14:32:01', task: 'Chat message', route: 'direct', model: 'Llama 3.1', duration: '1.2s' },
  { time: '14:31:45', task: 'Knowledge search', route: 'rag', model: 'Llama 3.1', duration: '2.8s' },
  { time: '14:31:22', task: 'Voice input', route: 'voice', model: 'Whisper', duration: '0.8s' },
  { time: '14:30:58', task: 'Memory query', route: 'memory', model: '-', duration: '0.3s' },
];

export default function DevPage() {
  const [activeTab, setActiveTab] = useState<'logs' | 'workers' | 'routing'>('logs');
  const [logFilter, setLogFilter] = useState<string>('all');

  const getLevelColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'error': return 'text-[var(--destructive)]';
      case 'warn': return 'text-[var(--warning)]';
      case 'debug': return 'text-[var(--muted-foreground)]';
      default: return 'text-[var(--primary)]';
    }
  };

  const getStatusColor = (status: WorkerHealth['status']) => {
    switch (status) {
      case 'healthy': return 'bg-[var(--success)]';
      case 'busy': return 'bg-[var(--warning)]';
      case 'error': return 'bg-[var(--destructive)]';
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (logFilter === 'all') return true;
    return log.level === logFilter;
  });

  return (
    <div className="p-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dev Tools</h1>
          <p className="text-[var(--muted-foreground)]">
            Debug panel, routing logs, and worker health
          </p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-sm font-medium hover:bg-[var(--muted)] transition-colors flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          <button className="px-4 py-2 rounded-lg bg-[var(--destructive)]/10 text-[var(--destructive)] text-sm font-medium hover:bg-[var(--destructive)]/20 transition-colors flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Clear Logs
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-[var(--card)] rounded-xl w-fit">
        {[
          { id: 'logs', label: 'Logs', icon: '📋' },
          { id: 'workers', label: 'Workers', icon: '⚙️' },
          { id: 'routing', label: 'Routing', icon: '🔀' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'logs' && (
        <div className="space-y-4">
          {/* Log filters */}
          <div className="flex gap-2">
            {['all', 'info', 'warn', 'error', 'debug'].map((filter) => (
              <button
                key={filter}
                onClick={() => setLogFilter(filter)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  logFilter === filter
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>

          {/* Log entries */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden font-mono text-sm">
            <div className="p-3 border-b border-[var(--border)] bg-[var(--secondary)] flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">Console Output</span>
              <span className="text-xs text-[var(--muted-foreground)]">{filteredLogs.length} entries</span>
            </div>
            <div className="max-h-[500px] overflow-y-auto">
              {filteredLogs.map((log, i) => (
                <div
                  key={log.id}
                  className="p-3 border-b border-[var(--border)]/50 hover:bg-[var(--secondary)]/50 transition-colors animate-fadeIn"
                  style={{ animationDelay: `${i * 0.03}s` }}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xs text-[var(--muted-foreground)] whitespace-nowrap">
                      {log.timestamp.toLocaleTimeString()}
                    </span>
                    <span className={`uppercase text-xs font-bold ${getLevelColor(log.level)}`}>
                      [{log.level}]
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]">
                      {log.source}
                    </span>
                    <span className="flex-1 text-[var(--foreground)]">{log.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'workers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workers.map((worker, i) => (
            <div
              key={worker.name}
              className="p-5 bg-[var(--card)] border border-[var(--border)] rounded-xl animate-fadeIn"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-mono font-semibold">{worker.name}</h3>
                <div className={`w-3 h-3 rounded-full ${getStatusColor(worker.status)}`}></div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Status</span>
                  <span className="font-medium capitalize">{worker.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Last Ping</span>
                  <span>{worker.lastPing.toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Requests</span>
                  <span className="font-medium">{worker.requests.toLocaleString()}</span>
                </div>
              </div>
              <button className="w-full mt-4 py-2 rounded-lg bg-[var(--secondary)] text-sm font-medium hover:bg-[var(--muted)] transition-colors">
                View Metrics
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'routing' && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[var(--border)] bg-[var(--secondary)]">
            <h3 className="font-semibold">Recent Routing Decisions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="text-left p-4 text-sm font-medium text-[var(--muted-foreground)]">Time</th>
                  <th className="text-left p-4 text-sm font-medium text-[var(--muted-foreground)]">Task</th>
                  <th className="text-left p-4 text-sm font-medium text-[var(--muted-foreground)]">Route</th>
                  <th className="text-left p-4 text-sm font-medium text-[var(--muted-foreground)]">Model</th>
                  <th className="text-left p-4 text-sm font-medium text-[var(--muted-foreground)]">Duration</th>
                </tr>
              </thead>
              <tbody>
                {routingLogs.map((entry, i) => (
                  <tr key={i} className="border-b border-[var(--border)]/50 hover:bg-[var(--secondary)]/50 transition-colors">
                    <td className="p-4 font-mono text-sm">{entry.time}</td>
                    <td className="p-4">{entry.task}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        entry.route === 'direct' ? 'bg-[var(--primary)]/10 text-[var(--primary)]' :
                        entry.route === 'rag' ? 'bg-[var(--accent)]/10 text-[var(--accent)]' :
                        entry.route === 'voice' ? 'bg-[var(--warning)]/10 text-[var(--warning)]' :
                        'bg-[var(--success)]/10 text-[var(--success)]'
                      }`}>
                        {entry.route}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-sm">{entry.model}</td>
                    <td className="p-4 font-mono text-sm">{entry.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
