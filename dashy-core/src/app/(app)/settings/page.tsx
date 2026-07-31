'use client';

import { useState } from 'react';

type VoicePreset = 'calm' | 'deep' | 'bright' | 'fast' | 'narrator' | 'assistant' | 'game';

const voicePresets: { id: VoicePreset; name: string; description: string }[] = [
  { id: 'calm', name: 'Calm', description: 'Relaxed, smooth pace' },
  { id: 'deep', name: 'Deep', description: 'Low, resonant voice' },
  { id: 'bright', name: 'Bright', description: 'Light, energetic tone' },
  { id: 'fast', name: 'Fast', description: 'Quick, efficient delivery' },
  { id: 'narrator', name: 'Narrator', description: 'Storytelling style' },
  { id: 'assistant', name: 'Assistant', description: 'Helpful and clear' },
  { id: 'game', name: 'Game Mode', description: 'Fun, game-like' },
];

const models = [
  { id: '1', name: 'Llama 3.1 70B', provider: 'Groq', status: 'available' },
  { id: '2', name: 'Mixtral 8x7B', provider: 'Groq', status: 'available' },
  { id: '3', name: 'Claude 3.5', provider: 'Anthropic', status: 'busy' },
  { id: '4', name: 'GPT-4o', provider: 'OpenAI', status: 'available' },
];

export default function SettingsPage() {
  const [selectedVoice, setSelectedVoice] = useState<VoicePreset>('calm');
  const [voiceRate, setVoiceRate] = useState(1);
  const [selectedModel, setSelectedModel] = useState('1');
  const [autoSaveMemory, setAutoSaveMemory] = useState(true);
  const [compactMode, setCompactMode] = useState(false);

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-[var(--muted-foreground)]">
          Customize your DashyCore AI experience
        </p>
      </div>

      <div className="space-y-6">
        {/* Model Selection */}
        <section className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            AI Model
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {models.map((model) => (
              <button
                key={model.id}
                onClick={() => setSelectedModel(model.id)}
                className={`p-4 rounded-xl border text-left transition-all duration-200 ${
                  selectedModel === model.id
                    ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                    : 'border-[var(--border)] hover:border-[var(--muted-foreground)]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{model.name}</span>
                  <div
                    className={`w-2 h-2 rounded-full ${
                      model.status === 'available' ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'
                    }`}
                  ></div>
                </div>
                <span className="text-sm text-[var(--muted-foreground)]">{model.provider}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Voice Settings */}
        <section className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            Voice Settings
          </h2>
          
          {/* Voice presets */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-3">Voice Preset</label>
            <div className="grid grid-cols-4 gap-2">
              {voicePresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setSelectedVoice(preset.id)}
                  className={`p-3 rounded-xl border text-center transition-all duration-200 ${
                    selectedVoice === preset.id
                      ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                      : 'border-[var(--border)] hover:border-[var(--muted-foreground)]'
                  }`}
                >
                  <div className="text-sm font-medium mb-1">{preset.name}</div>
                  <div className="text-xs text-[var(--muted-foreground)]">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Voice controls */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Speech Rate</label>
                <span className="text-sm text-[var(--muted-foreground)]">{voiceRate}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={voiceRate}
                onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
              <div className="flex justify-between text-xs text-[var(--muted-foreground)] mt-1">
                <span>Slower</span>
                <span>Faster</span>
              </div>
            </div>

            <button className="w-full py-3 rounded-xl bg-[var(--secondary)] border border-[var(--border)] flex items-center justify-center gap-2 hover:bg-[var(--muted)] transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Preview Voice</span>
            </button>
          </div>
        </section>

        {/* Memory Settings */}
        <section className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Memory
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--secondary)]">
              <div>
                <div className="font-medium">Auto-save to Memory</div>
                <div className="text-sm text-[var(--muted-foreground)]">
                  Automatically save important context
                </div>
              </div>
              <button
                onClick={() => setAutoSaveMemory(!autoSaveMemory)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  autoSaveMemory ? 'bg-[var(--primary)]' : 'bg-[var(--muted)]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    autoSaveMemory ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                ></div>
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--secondary)]">
              <div>
                <div className="font-medium">Memory Decay</div>
                <div className="text-sm text-[var(--muted-foreground)]">
                  Remove low-importance memories over time
                </div>
              </div>
              <button className="w-12 h-6 rounded-full bg-[var(--muted)]">
                <div className="w-5 h-5 rounded-full bg-white translate-x-0.5"></div>
              </button>
            </div>
          </div>
        </section>

        {/* Interface Settings */}
        <section className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
            </svg>
            Interface
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--secondary)]">
              <div>
                <div className="font-medium">Compact Mode</div>
                <div className="text-sm text-[var(--muted-foreground)]">
                  Use smaller UI elements
                </div>
              </div>
              <button
                onClick={() => setCompactMode(!compactMode)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  compactMode ? 'bg-[var(--primary)]' : 'bg-[var(--muted)]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    compactMode ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                ></div>
              </button>
            </div>
          </div>
        </section>

        {/* Account */}
        <section className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Account
          </h2>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--secondary)]">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center text-2xl text-white font-bold">
              A
            </div>
            <div className="flex-1">
              <div className="font-semibold text-lg">User</div>
              <div className="text-sm text-[var(--muted-foreground)]">user@example.com</div>
            </div>
            <button className="px-4 py-2 rounded-lg bg-[var(--muted)] text-sm font-medium hover:bg-[var(--muted-foreground)] transition-colors">
              Sign Out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
