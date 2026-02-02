import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sparkles, Trophy, Leaf, Zap, ChevronRight, Check } from 'lucide-react';
import { toast } from 'sonner';

export interface Clan {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
  gradient: string;
}

const clans: Clan[] = [
  {
    id: 'minimalist',
    name: 'The Minimalist',
    description: 'Master of essentials. You prioritize long-term peace over short-term thrills.',
    icon: Leaf,
    color: 'emerald',
    gradient: 'from-emerald-500/20 to-emerald-500/5',
  },
  {
    id: 'experience',
    name: 'The Seeker',
    description: 'Life is for living. You spend on memories, travel, and social growth.',
    icon: Trophy,
    color: 'amber',
    gradient: 'from-amber-500/20 to-amber-500/5',
  },
  {
    id: 'tech',
    name: 'The Optimizer',
    description: 'The future is now. You invest in tools, gadgets, and efficiency.',
    icon: Zap,
    color: 'blue',
    gradient: 'from-blue-500/20 to-blue-500/5',
  },
  {
    id: 'creative',
    name: 'The Artisan',
    description: 'Beauty first. You value aesthetics, art, and expressive purchases.',
    icon: Sparkles,
    color: 'purple',
    gradient: 'from-purple-500/20 to-purple-500/5',
  },
];

interface ClanSelectionProps {
  onSelect: (clanId: string) => void;
}

export function ClanSelection({ onSelect }: ClanSelectionProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleConfirm = () => {
    if (selected) {
      onSelect(selected);
      toast.success(`Welcome to ${clans.find(c => c.id === selected)?.name}!`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 px-6 py-12 animate-in fade-in duration-1000">
      <div className="mb-10">
        <h2 className="text-3xl font-black text-white tracking-tight mb-3 italic">Find Your Clan.</h2>
        <p className="text-white/40 text-sm leading-relaxed">
          Your spending isn't just numbers; it's a personality. Pick the archetype that fits your values.
        </p>
      </div>

      <div className="grid gap-4 flex-1 overflow-y-auto pb-10">
        {clans.map((clan) => {
          const Icon = clan.icon;
          const isSelected = selected === clan.id;

          return (
            <button
              key={clan.id}
              onClick={() => setSelected(clan.id)}
              className={cn(
                "relative text-left p-5 rounded-[2rem] border transition-all duration-500 group overflow-hidden",
                isSelected
                  ? "border-primary bg-primary/10 shadow-[0_20px_40px_-15px_rgba(255,107,0,0.3)]"
                  : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
              )}
            >
              <div className={cn(
                "absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-500",
                clan.gradient,
                isSelected && "opacity-100"
              )} />

              <div className="relative flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                  isSelected ? "bg-primary text-black" : "bg-white/5 text-white/40 group-hover:text-white"
                )}>
                  <Icon className="w-6 h-6" />
                </div>

                <div className="flex-1">
                  <h4 className={cn(
                    "font-bold text-lg transition-colors",
                    isSelected ? "text-white" : "text-white/60"
                  )}>{clan.name}</h4>
                  <p className="text-xs text-white/30 leading-snug">{clan.description}</p>
                </div>

                {isSelected && (
                  <div className="bg-primary rounded-full p-1 animate-in zoom-in duration-300">
                    <Check className="w-3 h-3 text-black stroke-[4px]" />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <Button
        disabled={!selected}
        onClick={handleConfirm}
        className="w-full h-16 rounded-3xl bg-white text-black hover:bg-white/90 font-black text-lg shadow-xl transition-all active:scale-[0.98]"
      >
        JOIN THE CLAN
        <ChevronRight className="ml-2 w-5 h-5" />
      </Button>
    </div>
  );
}
