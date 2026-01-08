import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dashboardSummary } from '@/store/actions/dashboardAction';
import { Users, CreditCard, DollarSign, AlertCircle, TrendingUp, Calendar } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid
} from 'recharts';

export default function DashboardPage() {
    const dispatch = useAppDispatch();
    const { summary, loading, error } = useAppSelector((state) => state.dashboard);

    useEffect(() => {
        dispatch(dashboardSummary());
    }, [dispatch]);

    const stats = [
        {
            title: 'Total Borrowers',
            value: summary?.total_borrowers ?? 0,
            icon: Users,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50 dark:bg-blue-950',
        },
        {
            title: 'Active Loans',
            value: summary?.total_active_loans ?? 0,
            icon: CreditCard,
            color: 'text-green-600',
            bgColor: 'bg-green-50 dark:bg-green-950',
        },
        {
            title: 'Total Loan Amount',
            value: `RWF ${summary?.total_loan_amount?.toLocaleString() ?? 0}`,
            icon: DollarSign,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50 dark:bg-purple-950',
        },
        {
            title: 'Overdue Loans',
            value: summary?.total_overdue_loans ?? 0,
            icon: AlertCircle,
            color: 'text-red-600',
            bgColor: 'bg-red-50 dark:bg-red-950',
        },
    ];

    if (error) {
        return (
            <div className="space-y-6">
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-800">{error}</p>
                </div>
            </div>
        );
    }

    if (loading && !summary) {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-48" />
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-32 rounded-xl" />
                    ))}
                </div>
                <div className="grid gap-6 lg:grid-cols-3">
                    <Skeleton className="lg:col-span-2 h-[400px] rounded-xl" />
                    <Skeleton className="h-[400px] rounded-xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => (
                    <Card key={index} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        {stat.title}
                                    </p>
                                    <h3 className="text-2xl font-bold tracking-tight mt-1">
                                        {stat.value}
                                    </h3>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2 min-w-0 flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Loan Activity
                        </CardTitle>
                        <CardDescription>
                            Loan amounts issued over the last 30 days
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                        <div className="flex-1 w-full mt-4 min-h-[350px]">
                            {summary?.recent_activity && summary.recent_activity.some(d => d.amount > 0) ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={summary.recent_activity}
                                        margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                                        <XAxis
                                            dataKey="date"
                                            tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            dy={10}
                                        />
                                        <YAxis
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            tickFormatter={(value) => `RWF ${value}`}
                                            dx={-10}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '8px',
                                                border: 'none',
                                                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                            }}
                                            formatter={(value: number) => [`RWF ${value.toLocaleString()}`, 'Amount']}
                                            labelFormatter={(label) => new Date(label).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                        />
                                        <Bar
                                            dataKey="amount"
                                            fill="hsl(var(--primary))"
                                            radius={[4, 4, 0, 0]}
                                            maxBarSize={40}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-2">
                                    <TrendingUp className="h-10 w-10 opacity-20" />
                                    <p>No loan activity in the last 30 days</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Top Borrowers</CardTitle>
                            <CardDescription>Most active borrowers by loan count</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {summary?.top_borrowers && summary.top_borrowers.length > 0 ? (
                                    summary.top_borrowers.map((borrower, index) => (
                                        <div key={index} className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-primary/10 w-8 h-8 rounded-full flex items-center justify-center text-primary font-bold text-xs">
                                                    {index + 1}
                                                </div>
                                                <span className="font-medium text-sm">{borrower.name}</span>
                                            </div>
                                            <span className="text-sm text-muted-foreground font-medium">
                                                {borrower.value} loans
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground text-sm">
                                        No borrowers found
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Upcoming Loans
                            </CardTitle>
                            <CardDescription>Next due payments</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {summary?.upcoming_loans && summary.upcoming_loans.length > 0 ? (
                                    summary.upcoming_loans.map((loan, index) => (
                                        <div key={index} className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0">
                                            <div>
                                                <p className="font-medium text-sm">{loan.borrower}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    Due {new Date(loan.due_date).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-sm">
                                                    RWF {loan.amount.toLocaleString()}
                                                </p>
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full inline-block mt-1 ${loan.status === 'overdue'
                                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30'
                                                    : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30'
                                                    }`}>
                                                    {loan.status.toUpperCase()}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground text-sm">
                                        No upcoming loans
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}