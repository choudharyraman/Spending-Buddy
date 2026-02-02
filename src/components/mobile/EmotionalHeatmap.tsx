import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export interface EmotionalDayData {
    date: Date;
    primaryEmotion: 'happy' | 'stressed' | 'impulsive' | 'calm' | 'regret' | 'bored' | 'neutral';
    intensity: number; // 0 to 1
    spendAmount: number;
}

interface EmotionalHeatmapProps {
    data: EmotionalDayData[];
}

const emotionColors: Record<string, string> = {
    happy: 'bg-yellow-400',
    stressed: 'bg-red-500',
    impulsive: 'bg-orange-500',
    calm: 'bg-blue-400',
    regret: 'bg-purple-600',
    bored: 'bg-zinc-400',
    neutral: 'bg-emerald-400',
};

const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function EmotionalHeatmap({ data }: EmotionalHeatmapProps) {
    // Group data into weeks (rows)
    const weeks = useMemo(() => {
        const sorted = [...data].sort((a, b) => a.date.getTime() - b.date.getTime());
        if (sorted.length === 0) return [];

        const weekRows: EmotionalDayData[][] = [];
        let currentWeek: EmotionalDayData[] = [];

        // Pad first week if start is not Monday
        const firstDay = sorted[0].date.getDay();
        const padding = firstDay === 0 ? 6 : firstDay - 1; // 0 is Sunday

        for (let i = 0; i < padding; i++) {
            // @ts-ignore
            currentWeek.push(null);
        }

        sorted.forEach((day) => {
            if (currentWeek.length === 7) {
                weekRows.push(currentWeek);
                currentWeek = [];
            }
            currentWeek.push(day);
        });

        if (currentWeek.length > 0) {
            while (currentWeek.length < 7) {
                // @ts-ignore
                currentWeek.push(null);
            }
            weekRows.push(currentWeek);
        }

        return weekRows.slice(-5); // Show last 5 weeks
    }, [data]);

    return (
        <div className="px-4 animate-fade-in">
            <div className="rounded-3xl bg-card backdrop-blur-xl border border-border p-5">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-foreground tracking-tight">Emotional Landscape</h3>
                        <p className="text-xs text-muted-foreground">Your spending moods over the last 30 days</p>
                    </div>
                </div>

                <div className="flex gap-2">
                    {/* Day Labels */}
                    <div className="flex flex-col justify-between py-1 text-[8px] font-bold text-muted-foreground/60 uppercase tracking-tighter w-4">
                        {days.map((d, i) => <span key={i}>{d}</span>)}
                    </div>

                    {/* Grid */}
                    <div className="flex flex-1 gap-1.5">
                        <TooltipProvider delayDuration={0}>
                            {weeks.map((week, wIndex) => (
                                <div key={wIndex} className="flex flex-col gap-1.5 flex-1">
                                    {week.map((day, dIndex) => (
                                        <Tooltip key={`${wIndex}-${dIndex}`}>
                                            <TooltipTrigger asChild>
                                                <div
                                                    className={cn(
                                                        "aspect-square w-full rounded-md transition-all duration-500",
                                                        day ? emotionColors[day.primaryEmotion] : 'bg-muted/10',
                                                        day ? "opacity-100 shadow-sm" : "opacity-20"
                                                    )}
                                                    style={{
                                                        opacity: day ? 0.3 + (day.intensity * 0.7) : 0.05,
                                                        animationDelay: `${(wIndex * 7 + dIndex) * 20}ms`
                                                    }}
                                                />
                                            </TooltipTrigger>
                                            {day && (
                                                <TooltipContent className="bg-popover border-border text-popover-foreground p-2 rounded-xl backdrop-blur-xl">
                                                    <div className="text-[10px] space-y-1">
                                                        <p className="font-bold uppercase tracking-widest text-muted-foreground">{day.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                                                        <div className="flex items-center gap-2">
                                                            <div className={cn("w-2 h-2 rounded-full", emotionColors[day.primaryEmotion])} />
                                                            <p className="capitalize font-semibold">{day.primaryEmotion}</p>
                                                        </div>
                                                        <p className="text-primary font-black">₹{day.spendAmount.toLocaleString()}</p>
                                                    </div>
                                                </TooltipContent>
                                            )}
                                        </Tooltip>
                                    ))}
                                </div>
                            ))}
                        </TooltipProvider>
                    </div>
                </div>

                {/* Legend */}
                <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 justify-center border-t border-border pt-4">
                    {Object.entries(emotionColors).map(([emotion, color]) => (
                        <div key={emotion} className="flex items-center gap-1.5">
                            <div className={cn("w-2 h-2 rounded-full", color)} />
                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{emotion}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
