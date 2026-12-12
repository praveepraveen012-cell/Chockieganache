import React, { useState, useRef, useEffect } from 'react';
import { X, Minus, Send, RotateCcw } from 'lucide-react';
import { sendChatMessage } from '../services/chatbotService';

const WELCOME_MESSAGE = {
  role: 'assistant',
  text: 'Hello! Welcome to Chockie Ganache. How can I help you today?'
};

function RobotAssistantIcon({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="18" y1="4" x2="18" y2="8.5" stroke="#C6A15B" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="18" cy="3.5" r="2" fill="#7F1B46" />
      <rect x="4" y="15" width="3" height="7" rx="1.5" fill="#C6A15B" />
      <rect x="29" y="15" width="3" height="7" rx="1.5" fill="#C6A15B" />
      <rect x="7" y="9" width="22" height="19" rx="5.5" fill="#7F1B46" stroke="#C6A15B" strokeWidth="1.6" />
      <rect x="10.5" y="13" width="15" height="6.5" rx="3" fill="#FFF5EC" />
      <circle cx="14.5" cy="16.2" r="1.5" fill="#7F1B46" />
      <circle cx="21.5" cy="16.2" r="1.5" fill="#7F1B46" />
      <path d="M14 23C15.2 24.4 20.8 24.4 22 23" stroke="#E8C6B9" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function HelperChatbot() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open && !minimized && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, open, minimized]);

  const sendTurn = async (text, historySnapshot) => {
    setLoading(true);
    const result = await sendChatMessage(text, historySnapshot);
    setLoading(false);

    setMessages((prev) => [
      ...prev,
      {
        role: 'assistant',
        text: result.reply,
        canRetry: result.canRetry,
        retryPrompt: result.canRetry ? text : undefined
      }
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const historySnapshot = messages;
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    await sendTurn(trimmed, historySnapshot);
  };

  const handleRetry = async (promptText) => {
    if (!promptText || loading) return;
    const historyWithoutError = messages.slice(0, -1);
    setMessages(historyWithoutError);
    await sendTurn(promptText, historyWithoutError);
  };

  return (
    <div className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      {open && (
        <div
          className={`${
            minimized
              ? 'w-72 sm:w-80'
              : 'fixed inset-x-3 bottom-20 top-16 sm:static sm:w-[400px] sm:h-[520px]'
          } mb-3 border border-[#C6A15B]/60 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-200`}
          style={{ background: 'linear-gradient(180deg, #FFF5EC 0%, #E8C6B9 100%)' }}
          role="dialog"
          aria-label="Chockie Assistant"
        >
          {/* Subtle Strawberry Gradient Header */}
          <div
            className="px-4 py-3.5 flex items-center justify-between border-b border-[#C6A15B]/40 shrink-0 text-[#FFF5EC]"
            style={{ background: 'linear-gradient(135deg, #7F1B46 0%, #A94D69 60%, #D99F98 100%)' }}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#FFF5EC] border border-[#C6A15B] flex items-center justify-center shadow-xs">
                <RobotAssistantIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="font-display text-[15px] font-semibold text-[#FFF5EC] leading-tight">
                  Chockie Assistant
                </div>
                <div className="text-[11px] text-[#FFF5EC]/85">Online</div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMinimized((m) => !m)}
                aria-label={minimized ? 'Expand assistant' : 'Minimise assistant'}
                className="p-1.5 rounded-md text-[#FFF5EC]/85 hover:text-white hover:bg-[#7F1B46]/40 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close helper chatbot"
                className="p-1.5 rounded-md text-[#FFF5EC]/85 hover:text-white hover:bg-[#7F1B46]/40 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Scrollable Conversational Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed whitespace-pre-line shadow-xs ${
                        msg.role === 'user'
                          ? 'bg-[#7F1B46] text-white rounded-br-sm'
                          : 'bg-[#FFF5EC] border border-[#E8C6B9] text-[#351923] rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.canRetry && msg.retryPrompt && (
                      <button
                        type="button"
                        onClick={() => handleRetry(msg.retryPrompt)}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#351923] bg-[#C6A15B] hover:bg-[#E7CC92] px-2.5 py-1 rounded-md transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Retry
                      </button>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start" aria-label="Chockie Assistant is typing">
                    <div className="bg-[#FFF5EC] border border-[#E8C6B9] text-[#6B4350] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm">
                      Thinking...
                    </div>
                  </div>
                )}

                <div ref={endRef} />
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSubmit}
                className="p-3 bg-[#FFF5EC]/95 border-t border-[#E8C6B9] flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  aria-label="Type your message"
                  className="flex-1 text-[14px] sm:text-[15px] px-3.5 py-2.5 rounded-lg border border-[#E8C6B9] bg-white text-[#351923] placeholder:text-[#6B4350]/70 focus:outline-none focus:border-[#C6A15B]"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="p-2.5 rounded-lg bg-[#C6A15B] text-[#351923] hover:bg-[#E7CC92] transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Warm Ivory Circular AI Robot Button */}
      <div className="group flex items-center gap-2.5">
        {!open && (
          <span className="pointer-events-none hidden sm:inline-block bg-[#FFF5EC] text-[#7F1B46] text-xs font-semibold px-3 py-1.5 rounded-md shadow-md border border-[#C6A15B] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200">
            Need help? Ask us!
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setMinimized(false);
          }}
          aria-label={open ? 'Close Chockie Assistant' : 'Open AI virtual assistant'}
          className="chatbot-float w-14 h-14 rounded-full bg-[#FFF5EC] text-[#7F1B46] border-2 border-[#C6A15B] flex items-center justify-center shadow-xl hover:scale-105 hover:bg-[#E8C6B9]/40 transition-all duration-200"
        >
          {open ? <X className="w-6 h-6 text-[#7F1B46]" /> : <RobotAssistantIcon className="w-8 h-8" />}
        </button>
      </div>
    </div>
  );
}
