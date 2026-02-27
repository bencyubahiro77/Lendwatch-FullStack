import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PieChart as PieChartIcon } from 'lucide-react';
import type { LoanStatusBreakdown } from '@/types/dashboard.types';

interface LoanStatusDonutProps {
    breakdown: LoanStatusBreakdown;
}

const SEGMENTS = [
    { key: 'pending' as const, label: 'Pending', color: '#3b82f6' }, // blue-500
    { key: 'overdue' as const, label: 'Overdue', color: '#ef4444' }, // red-500
    { key: 'paid' as const, label: 'Paid', color: '#22c55e' }, // green-500
];

interface TooltipPayload {
    name: string;
    value: number;
    payload: { pct: string };
}

interface CustomTooltipProps {
    active?: boolean;
    payload?: TooltipPayload[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
    if (!active || !payload?.length) return null;
    const item = payload[0];
    return (
        <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-md text-sm">
            <p className="font-semibold">{item.name}</p>
            <p className="text-muted-foreground">
                {item.value} loan{item.value !== 1 ? 's' : ''} ({item.payload.pct})
            </p>
        </div>
    );
}

export function LoanStatusDonut({ breakdown }: LoanStatusDonutProps) {
    const { pending, overdue, paid, total } = breakdown;

    const data = SEGMENTS.map(({ key, label, color }) => {
        const count = breakdown[key];
        const pct = total > 0 ? `${Math.round((count / total) * 100)}%` : '0%';
        return { name: label, value: count, color, pct };
    }).filter((d) => d.value > 0);

    const isEmpty = total === 0;

    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <PieChartIcon className="h-5 w-5" />
                    Loan Status Breakdown
                </CardTitle>
                <CardDescription>
                    {total} total loan{total !== 1 ? 's' : ''} — {pending} pending · {overdue} overdue · {paid} paid
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex items-center justify-center min-h-[260px]">
                {isEmpty ? (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <PieChartIcon className="h-10 w-10 opacity-20" />
                        <p className="text-sm">No loans recorded yet</p>
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={68}
                                outerRadius={100}
                                paddingAngle={3}
                                dataKey="value"
                                strokeWidth={0}
                            >
                                {data.map((entry) => (
                                    <Cell key={entry.name} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend
                                iconType="circle"
                                iconSize={8}
                                formatter={(value: string, entry: unknown) => {
                                    const e = entry as { payload: { value: number; pct: string } };
                                    return (
                                        <span className="text-xs text-foreground">
                                            {value} ({e.payload.value} · {e.payload.pct})
                                        </span>
                                    );
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </CardContent>
        </Card>
    );
}
