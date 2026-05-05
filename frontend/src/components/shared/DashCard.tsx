import type { ReactNode } from 'react';

interface DashCardProps {
  children: ReactNode;
  className?: string;
}

export function DashCard({ children, className = '' }: DashCardProps) {
  return (
    <div className={`bg-white dark:bg-[#1a1d27] border border-gray-200/80 dark:border-white/[0.07] rounded-2xl shadow-sm ${className}`}>
      {children}
    </div>
  );
}
