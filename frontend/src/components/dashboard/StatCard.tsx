import { Card, CardContent } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    color: string;
    bgColor: string;
    subtitle?: string;
}

export function StatCard({ title, value, icon: Icon, color, bgColor, subtitle }: StatCardProps) {
    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
                <div className="flex items-center gap-4">
                    <div className={`${bgColor} p-3 rounded-lg flex-shrink-0`}>
                        <Icon className={`w-6 h-6 ${color}`} />
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
                        <h3 className="text-2xl font-bold tracking-tight mt-1">{value}</h3>
                        {subtitle && (
                            <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
