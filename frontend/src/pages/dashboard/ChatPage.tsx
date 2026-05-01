import ModernChat from '@/components/ai/ModernChat';
import DarkMode from '@/utils/darkmode';

export default function ChatPage() {
  return (
    <div className="-mx-4 md:-mx-6">

      {/* ── Sticky page header ── */}
      <div className="sticky top-0 z-20 px-4 md:px-6 pt-5 pb-4 bg-[#f0ede8] dark:bg-[#111318] border-b border-black/[0.06] dark:border-white/[0.05]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gray-400 dark:text-gray-500 mb-0.5">
              Your portfolio assistant
            </p>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
              Credora AI
            </h1>
          </div>
          <span className="hidden lg:flex"><DarkMode /></span>
        </div>
      </div>

      <ModernChat />
    </div>
  );
}
