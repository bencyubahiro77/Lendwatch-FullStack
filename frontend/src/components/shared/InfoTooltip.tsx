import { Info } from 'lucide-react';

interface InfoTooltipProps {
    content: string;
}

export function InfoTooltip({ content }: InfoTooltipProps) {
    return (
        <div className="group relative inline-block ml-1 align-middle">
            <Info className="h-4 w-4 text-muted-foreground cursor-help hover:text-primary transition-colors" />
            <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-64 ml-2 -translate-x-1/2 rounded-md bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md opacity-0 transition-opacity group-hover:opacity-100 z-50 border border-border">
                {content}
                <div className="absolute top-full left-1/2 -mt-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-popover border-b border-r border-border" />
            </div>
        </div>
    );
}
