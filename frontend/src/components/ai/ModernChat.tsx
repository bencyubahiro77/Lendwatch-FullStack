import React, { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { sendChatMessage } from '@/store/actions/chatAction';
import { addMessage } from '@/store/slices/chatSlice';
import { Layers, Send, Bookmark } from 'lucide-react';
import MessageContent from './MessageContent';

const SUGGESTIONS = [
  "Summarize this month's performance",
  "Who hasn't paid yet this week?",
  "Draft reminder for overdue loans",
  "Forecast next quarter's cashflow",
] as const;

export default function ModernChat() {
  const dispatch = useAppDispatch();
  const { messages, isTyping } = useAppSelector((s) => s.chat);
  const { user }               = useAppSelector((s) => s.auth);

  const [inputText, setInputText] = useState('');
  const messagesEndRef  = useRef<HTMLDivElement>(null);
  const textareaRef     = useRef<HTMLTextAreaElement>(null);

  const firstName = user?.full_name?.trim().split(/\s+/)[0] ?? 'there';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isTyping]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    dispatch(addMessage({ text: trimmed, sender: 'user' }));
    dispatch(sendChatMessage({ message: trimmed }));
  };

  const handleSend = () => {
    send(inputText);
    setInputText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Reusable sub-pieces ───────────────────────────────────────────────────

  const BotIcon = () => (
    <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 mt-0.5">
      <Layers className="h-4 w-4 text-white" />
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-[calc(100vh/0.9-130px)] lg:h-[calc(100vh/0.9-74px)]">

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 space-y-5">

        {/* Welcome — always rendered as the first bot message */}
        <div className="flex items-start gap-3">
          <BotIcon />
          <div className="bg-white dark:bg-[#22262f] border border-gray-100 dark:border-white/[0.06] rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm max-w-[78%]">
            <p className="text-[14px] text-gray-700 dark:text-gray-200 leading-relaxed">
              Hi {firstName} — I'm Credora AI. I can summarize your portfolio, draft reminders, or flag risks. What would you like to look at?
            </p>
          </div>
        </div>

        {/* Chat history */}
        {messages
          .filter((msg) => msg.sender === 'user' || msg.text !== '')
          .map((msg) =>
            msg.sender === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm max-w-[78%]">
                  <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">
                    {msg.text}
                  </p>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-3">
                <BotIcon />
                <div className="bg-white dark:bg-[#22262f] border border-gray-100 dark:border-white/[0.06] rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm max-w-[78%] text-gray-900 dark:text-gray-100">
                  <MessageContent text={msg.text} />
                </div>
              </div>
            )
          )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-start gap-3">
            <BotIcon />
            <div className="bg-white dark:bg-[#22262f] border border-gray-100 dark:border-white/[0.06] rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-1.5 h-[42px]">
              <span className="h-2 w-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce [animation-delay:0ms]" />
              <span className="h-2 w-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="h-2 w-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
        </div>{/* end max-w-3xl */}
      </div>

      {/* ── Input area ── */}
      <div className="shrink-0 border-t border-[#ECECE7] dark:border-[#1C2230] bg-[#FAFAF7] dark:bg-[#0B0E14]">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-4">

        {/* Quick suggestions */}
        <div className="flex gap-2 flex-wrap mb-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="px-3.5 py-1.5 text-[12px] font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-white/[0.06] border border-gray-200 dark:border-white/[0.08] rounded-full hover:bg-gray-50 dark:hover:bg-white/[0.1] hover:border-gray-300 dark:hover:border-white/[0.15] transition-colors"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input box */}
        <div className="bg-white dark:bg-[#11151D] border border-[#ECECE7] dark:border-[#1C2230] rounded-[14px] px-4 py-3 flex items-end gap-2 focus-within:border-[#1E5AE8] dark:focus-within:border-[#1E5AE8] focus-within:ring-2 focus-within:ring-[#1E5AE8]/20 transition-all">
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your portfolio..."
            rows={1}
            style={{ height: '24px' }}
            className="flex-1 resize-none bg-transparent border-0 outline-none text-[14px] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 max-h-[120px] overflow-y-auto leading-6"
          />
          <div className="flex items-center gap-1.5 shrink-0 mb-0.5">
            <button
              title="Save prompt"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors"
            >
              <Bookmark className="h-4 w-4" />
            </button>
            <button
              onClick={handleSend}
              disabled={!inputText.trim()}
              title="Send"
              className="p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between mt-2 px-1">
          <span className="text-[11px] text-gray-400 dark:text-gray-500">
            Credora AI can make mistakes — verify critical numbers.
          </span>
          <span className="text-[11px] text-gray-400 dark:text-gray-500 hidden sm:block">
            Enter to send · Shift+Enter for new line
          </span>
        </div>
        </div>{/* end max-w-3xl */}
      </div>
    </div>
  );
}
