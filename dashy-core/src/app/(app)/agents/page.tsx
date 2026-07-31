'use client';

import { useState } from 'react';

interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: 'idle' | 'thinking' | 'working';
  capabilities: string[];
}

const agents: Agent[] = [
  {
    id: '1',
    name: 'Research Agent',
    description: 'Deep research with web search and source analysis',
    icon: '🔍',
    status: 'idle',
    capabilities: ['Web Search', 'Source Analysis', 'Fact Checking', 'Citation'],
  },
  {
    id: '2',
    name: 'Code Agent',
    description: 'Write, review, and debug code across languages',
    icon: '💻',
    status: 'idle',
    capabilities: ['Code Generation', 'Code Review', 'Debugging', 'Testing'],
  },
  {
    id: '3',
    name: 'Writer Agent',
    description: 'Create content with editing and formatting',
    icon: '✍️',
    status: 'idle',
    capabilities: ['Writing', 'Editing', 'Formatting', 'SEO'],
  },
  {
    id: '4',
    name: 'Data Agent',
    description: 'Analyze data, create visualizations, and insights',
    icon: '📊',
    status: 'idle',
    capabilities: ['Data Analysis', 'Charts', 'Statistics', 'Insights'],
  },
  {
    id: '5',
    name: 'Memory Agent',
    description: 'Manage and retrieve from your memory bank',
    icon: '🧠',
    status: 'idle',
    capabilities: ['Memory Search', 'Memory Storage', 'Context Building', 'Deduplication'],
  },
  {
    id: '6',
    name: 'Voice Agent',
    description: 'Process voice input and generate audio responses',
    icon: '🎙️',
    status: 'idle',
    capabilities: ['Speech to Text', 'Text to Speech', 'Voice Selection', 'Audio Export'],
  },
];

const tools = [
  { id: '1', name: 'Web Search', enabled: true, icon: '🌐' },
  { id: '2', name: 'Knowledge Search', enabled: true, icon: '📚' },
  { id: '3', name: 'Memory Search', enabled: true, icon: '🧠' },
  { id: '4', name: 'Code Helper', enabled: true, icon: '💻' },
  { id: '5', name: 'File Read', enabled: false, icon: '📄' },
  { id: '6', name: 'Task Planner', enabled: false, icon: '📋' },
  { id: '7', name: 'Image Gen', enabled: false, icon: '🎨' },
  { id: '8', name: 'Voice Synthesis', enabled: false, icon: '🔊' },
];

export default function AgentsPage() {
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [workflowName, setWorkflowName] = useState('');

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Agents & Tools</h1>
        <p className="text-[var(--muted-foreground)]">
          Configure agents, tools, and build custom workflows
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agents grid */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Available Agents</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agents.map((agent, i) => (
              <div
                key={agent.id}
                onClick={() => setSelectedAgent(agent)}
                className={`p-5 bg-[var(--card)] border rounded-xl cursor-pointer transition-all duration-200 card-hover animate-fadeIn ${
                  selectedAgent?.id === agent.id
                    ? 'border-[var(--primary)] glow-border'
                    : 'border-[var(--border)]'
                }`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[var(--secondary)] flex items-center justify-center text-2xl">
                    {agent.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{agent.name}</h3>
                      <div
                        className={`w-2 h-2 rounded-full ${
                          agent.status === 'idle'
                            ? 'bg-[var(--muted-foreground)]'
                            : agent.status === 'thinking'
                            ? 'bg-[var(--warning)]'
                            : 'bg-[var(--primary)]'
                        }`}
                      ></div>
                    </div>
                    <p className="text-sm text-[var(--muted-foreground)] mb-3">{agent.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {agent.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="text-xs px-2 py-1 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-6">
          {/* Tools */}
          <div className="p-5 bg-[var(--card)] border border-[var(--border)] rounded-xl">
            <h2 className="text-lg font-semibold mb-4">Tools</h2>
            <div className="space-y-3">
              {tools.map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-[var(--secondary)]"
                >
                  <div className="flex items-center gap-3">
                    <span>{tool.icon}</span>
                    <span className="text-sm font-medium">{tool.name}</span>
                  </div>
                  <button
                    className={`w-10 h-6 rounded-full transition-colors ${
                      tool.enabled ? 'bg-[var(--primary)]' : 'bg-[var(--muted)]'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        tool.enabled ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    ></div>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Create workflow */}
          <div className="p-5 bg-[var(--card)] border border-[var(--border)] rounded-xl">
            <h2 className="text-lg font-semibold mb-4">Create Workflow</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Workflow Name</label>
                <input
                  type="text"
                  value={workflowName}
                  onChange={(e) => setWorkflowName(e.target.value)}
                  placeholder="My workflow..."
                  className="w-full px-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] transition-all duration-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Steps</label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-2 rounded bg-[var(--secondary)]">
                    <div className="w-6 h-6 rounded bg-[var(--primary)] text-white text-xs flex items-center justify-center">1</div>
                    <span className="text-sm flex-1">Receive input</span>
                    <button className="text-[var(--muted-foreground)] hover:text-[var(--destructive)]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded bg-[var(--secondary)]">
                    <div className="w-6 h-6 rounded bg-[var(--primary)] text-white text-xs flex items-center justify-center">2</div>
                    <span className="text-sm flex-1">Search memory</span>
                    <button className="text-[var(--muted-foreground)] hover:text-[var(--destructive)]">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <button className="w-full py-2 border-2 border-dashed border-[var(--border)] rounded-lg text-sm text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add step
                  </button>
                </div>
              </div>
              <button className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white font-medium hover:opacity-90 transition-all duration-200 btn-hover">
                Create Workflow
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
