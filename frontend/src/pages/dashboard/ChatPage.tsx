import ModernChat from '@/components/ai/ModernChat';
import DarkMode from '@/utils/darkmode';
import { useAppDispatch } from '@/store/hooks';
import { clearMessages } from '@/store/slices/chatSlice';
import { SquarePen } from 'lucide-react';

export default function ChatPage() {
  const dispatch = useAppDispatch();

  return (
    <div className="-mx-4 md:-mx-6">

      {/* ── Sticky page header ── */}
      <div className="sticky top-0 z-20 px-4 md:px-6 pt-5 pb-4 bg-[#FAFAF7] dark:bg-[#0B0E14] border-b border-black/[0.06] dark:border-white/[0.05]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mb-0.5">
              Your portfolio assistant
            </p>
            <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-gray-900 dark:text-white">
              Credora AI
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch(clearMessages())}
              title="New chat"
              className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-gray-600 dark:text-gray-300 bg-white dark:bg-white/[0.06] border border-gray-200 dark:border-white/[0.08] rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.1] transition-colors"
            >
              <SquarePen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New chat</span>
            </button>
            <span className="hidden lg:flex"><DarkMode /></span>
          </div>
        </div>
      </div>

      <ModernChat />
    </div>
  );
}
