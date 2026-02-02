import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Trophy, TrendingUp, TrendingDown, Target } from 'lucide-react';

interface CategoryBenchmark {
    category: string;
    userAmount: number;
    clanAverage: number;
}

interface ClanComparisonProps {
    clanName: string;
    data: CategoryBenchmark[];
}

export function ClanComparison({ clanName, data }: ClanComparisonProps) {
    const stats = useMemo(() => {
        let totalUser = 0;
        let totalClan = 0;

        data.forEach(item => {
            totalUser += item.userAmount;
            totalClan += item.clanAverage;
        });

        const diff = totalUser - totalClan;
        const percent = totalClan > 0 ? (diff / totalClan) * 100 : 0;

        return {
            isHigher: diff > 0,
            percent: Math.abs(Math.round(percent)),
            totalDiff: Math.abs(diff)
        };
    }, [data]);

    return (
        <div className="px-4 animate-fade-in mb-6">
            <div className="rounded-[2.5rem] bg-card backdrop-blur-xl border border-border p-6 shadow-2xl">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <Target className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-foreground tracking-tight leading-none uppercase italic">{clanName} <span className="text-primary">Benchmark</span></h3>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold mt-1">Real-time social comparison</p>
                    </div>
                </div>

                <div className="grid gap-6">
                    {data.map((item) => {
                        const ratio = item.clanAverage > 0 ? (item.userAmount / (item.userAmount + item.clanAverage)) * 100 : 50;
                        const userOff = item.userAmount > item.clanAverage;
                        const diffPercent = item.clanAverage > 0 ? Math.round(((item.userAmount - item.clanAverage) / item.clanAverage) * 100) : 0;

                        return (
                            <div key={item.category} className="space-y-2">
                                <div className="flex justify-between items-end px-1">
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">{item.category}</span>
                                    <div className={cn(
                                        "flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full",
                                        userOff ? "text-red-400 bg-red-400/10" : "text-emerald-400 bg-emerald-400/10"
                                    )}>
                                        {userOff ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                        {Math.abs(diffPercent)}% {userOff ? 'ABOVE' : 'BELOW'}
                                    </div>
                                </div>

                                <div className="relative h-6 bg-muted rounded-full overflow-hidden flex">
                                    {/* Visual balance bar */}
                                    <div
                                        className="absolute left-1/2 top-0 bottom-0 w-px bg-border z-10"
                                    />

                                    <div
                                        className={cn(
                                            "h-full transition-all duration-1000 ease-out flex items-center justify-end pr-3",
                                            userOff ? "bg-red-500/20" : "bg-emerald-500/20"
                                        )}
                                        style={{ width: `${ratio}%` }}
                                    >
                                        <span className="text-[10px] font-black text-foreground italic text-right whitespace-nowrap">YOU</span>
                                    </div>

                                    <div className="flex-1 bg-muted/30 flex items-center pl-3">
                                        <span className="text-[10px] font-bold text-muted-foreground italic uppercase tracking-tighter whitespace-nowrap">CLAN AVG</span>
                                    </div>
                                </div>

                                <div className="flex justify-between px-1">
                                    <span className="text-[9px] font-medium text-muted-foreground/60">₹{item.userAmount.toLocaleString()}</span>
                                    <span className="text-[9px] font-medium text-muted-foreground/60">₹{item.clanAverage.toLocaleString()}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-8 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                    <p className="text-xs text-foreground/80 leading-relaxed italic">
                        "You're spending <strong>{stats.percent}% {stats.isHigher ? 'more' : 'less'}</strong> than the {clanName} average.
                        Focus on your {data.sort((a, b) => (b.userAmount - b.clanAverage) - (a.userAmount - a.clanAverage))[0].category} habit to find more balance."
                    </p>
                </div>
            </div>
        </div>
    );
}
