import React, { useState } from 'react';
import { Bot, X, Send, Sparkles, Loader2, Car } from 'lucide-react';
import { askCarAssistant } from '../services/api';

const QUICK_PROMPTS = [
  'Explain the engine technology & induction setup',
  'How did this model evolve across generations?',
  'Who are its main rival models and mechanical differences?',
  'What defines its real-world chassis & performance character?',
];

export function AIAssistantDrawer({ activeVehicle }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to VELOCEVAULT AI. Ask me about powertrain engineering, generational differences, historical origins, or rival benchmarks.',
    },
  ]);

  const sendMessage = async (questionText) => {
    const q = (questionText || input).trim();
    if (!q || loading) return;

    const nextMessages = [...messages, { role: 'user', content: q }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const { answer } = await askCarAssistant({
        question: q,
        vehicleContext: activeVehicle || null,
        history: nextMessages.slice(-8),
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: answer }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Assistant error: ${err.message || 'Unable to reach AI endpoint.'}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 text-sm font-bold text-black shadow-2xl hover:scale-105 transition-transform"
      >
        <Bot className="h-5 w-5" />
        <span className="hidden sm:inline">VeloceVault AI</span>
      </button>

      {/* Slide-Over Panel */}
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-950 shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">VELOCEVAULT AI Engineer</h3>
                  <p className="text-[11px] text-zinc-500">Powertrain, History & Rival Analysis</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Active Context Banner */}
            <div className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-900 px-5 py-2.5 text-xs flex items-center gap-2">
              <Car className="h-4 w-4 text-amber-500 shrink-0" />
              <span className="truncate text-zinc-600 dark:text-zinc-300">
                {activeVehicle?.overview?.fullName
                  ? `Dossier Context: ${activeVehicle.overview.fullName}`
                  : 'General Automotive Encyclopedia Mode'}
              </span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-amber-500 text-black font-medium'
                        : 'bg-zinc-100 dark:bg-obsidian-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
                  <span>Analyzing technical records...</span>
                </div>
              )}
            </div>

            {/* Quick Prompts */}
            <div className="border-t border-zinc-200 dark:border-zinc-800 px-4 py-2.5 flex gap-2 overflow-x-auto">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendMessage(qp)}
                  className="shrink-0 rounded-full border border-zinc-200 dark:border-zinc-700 px-3 py-1 text-[11px] text-zinc-600 dark:text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="border-t border-zinc-200 dark:border-zinc-800 p-4 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about engine tech, rivals, specs..."
                className="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-xl bg-amber-500 px-3.5 py-2.5 text-black hover:bg-amber-400 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}