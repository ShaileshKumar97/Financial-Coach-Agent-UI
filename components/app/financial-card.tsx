'use client';

import React, { useState } from 'react';
import { useDataChannel } from '@livekit/components-react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Info, ChevronDown, ChevronUp } from 'lucide-react';

const VERSION = "1.0.0";

interface CardData {
  id: string;
  type: string;
  question: string;
  content: string;
}

export function FinancialCard() {
  const [cards, setCards] = useState<CardData[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lastSessionId, setLastSessionId] = useState<string | null>(null);

  useDataChannel("financial_card", (msg) => {
    try {
      const payload = msg.payload;
      if (!payload || payload.length === 0) return;

      const decoder = new TextDecoder();
      const str = decoder.decode(payload).trim();
      if (!str) return;

      const startIdx = str.indexOf('{');
      const endIdx = str.lastIndexOf('}');
      if (startIdx === -1 || endIdx === -1 || (endIdx <= startIdx)) return;

      const jsonStr = str.substring(startIdx, endIdx + 1);
      const data = JSON.parse(jsonStr);

      if (data.type === "financial_data_card") {
        const sessionId = data.session_id || null;

        setCards(prev => {
          // If a new session starts, clear old cards
          const isNewSession = sessionId && sessionId !== lastSessionId;
          const baseCards = isNewSession ? [] : prev;

          if (isNewSession) {
            setLastSessionId(sessionId);
            console.log(`[FinancialCard v${VERSION}] New session detected: ${sessionId}. Clearing old cards.`);
          }

          const newCard: CardData = {
            id: Math.random().toString(36).substring(2, 9),
            ...data
          };
          setActiveId(newCard.id);
          return [...baseCards, newCard];
        });
      }
    } catch (e) {
      console.error(`[FinancialCard v${VERSION}] Parse error:`, e);
    }
  });

  const removeCard = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCards(prev => {
      const updated = prev.filter(c => c.id !== id);
      if (activeId === id) {
        // Set the next available message as active if we closed the active one
        setActiveId(updated.length > 0 ? updated[updated.length - 1].id : null);
      }
      return updated;
    });
  };

  return (
    <div className="fixed right-6 top-24 z-50 flex w-full max-w-[420px] flex-col gap-4 pointer-events-none pb-20">
      <AnimatePresence mode="popLayout" initial={false}>
        {cards.map((card) => {
          const isActive = card.id === activeId;

          return (
            <motion.div
              key={card.id}
              layout
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className={`pointer-events-auto flex flex-col overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-500 ${isActive
                ? 'border-cyan-400/40 bg-[#121212]/95 shadow-[0_20px_50px_rgba(0,0,0,0.5)]'
                : 'border-white/10 bg-[#121212]/70 hover:bg-[#121212]/90'
                }`}
            >
              {/* Header / Title Bar */}
              <div
                onClick={() => setActiveId(isActive ? null : card.id)}
                className="flex cursor-pointer items-center justify-between p-4 group"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${isActive ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]' : 'bg-white/5 text-white/40'}`}>
                    <Info size={18} />
                  </div>
                  <h3 className={`truncate text-sm font-semibold tracking-tight transition-colors ${isActive ? 'text-white' : 'text-white/50 group-hover:text-white/80'}`}>
                    {card.question}
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => removeCard(card.id, e)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/20 transition-all hover:bg-red-500/10 hover:text-red-400"
                    title="Close Insight"
                  >
                    <X size={16} />
                  </button>
                  <div className={`transition-transform duration-300 ${isActive ? 'rotate-180 text-cyan-400' : 'text-white/20'}`}>
                    <ChevronDown size={18} />
                  </div>
                </div>
              </div>

              {/* Content Area (Visible only when Active) */}
              <AnimatePresence initial={false}>
                {isActive && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                  >
                    <div className="border-t border-white/5 px-4 pb-5 pt-3">
                      <div className="max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        <div className="text-sm leading-relaxed text-white/80 whitespace-pre-wrap font-medium">
                          {card.content}
                        </div>
                      </div>
                      <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-3">
                        <div className="flex gap-1.5 grayscale opacity-40">
                          <div className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                          <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                          <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                        </div>
                        <span className="text-[9px] font-mono text-cyan-400/30 uppercase tracking-[0.2em]">
                          Financial Coach • v{VERSION}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </AnimatePresence>

      <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(34, 211, 238, 0.1);
                    border-radius: 10px;
                }
                .custom-scrollbar:hover::-webkit-scrollbar-thumb {
                    background: rgba(34, 211, 238, 0.2);
                }
            `}</style>
    </div>
  );
}
