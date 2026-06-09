import type { ReactNode } from 'react';

interface DashCardProps {
  children: ReactNode;
  className?: string;
}

export function DashCard({ children, className = '' }: DashCardProps) {
  return (
    <div className={`bg-white dark:bg-[#11151D] border border-[#ECECE7] dark:border-[#1C2230] rounded-[14px] shadow-[0_1px_2px_rgba(11,18,32,0.04),0_1px_1px_rgba(11,18,32,0.03)] ${className}`}>
      {children}
    </div>
  );
}
