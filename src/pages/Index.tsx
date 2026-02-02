import { useState, useMemo } from 'react';
import { MobileHeader } from '@/components/mobile/MobileHeader';
import { MobileNavBar } from '@/components/mobile/MobileNavBar';
import { QuickStats } from '@/components/mobile/QuickStats';
import { InsightCarousel } from '@/components/mobile/InsightCarousel';
import { CategoryGrid } from '@/components/mobile/CategoryGrid';
import { MobilePatternList } from '@/components/mobile/MobilePatternList';
import { MobileTransactionList } from '@/components/mobile/MobileTransactionList';
import { MobileAskAI } from '@/components/mobile/MobileAskAI';
import { MobileScanDocument } from '@/components/mobile/MobileScanDocument';
import { MobileHeatmap } from '@/components/mobile/MobileHeatmap';
import { MomentStories, MomentStory } from '@/components/mobile/MomentStories';
import { EmotionTagger, EmotionTag, EmotionSummary } from '@/components/mobile/EmotionTagger';
import { SpendingSeasons, SpendingSeason } from '@/components/mobile/SpendingSeasons';
import { WeeklyCheckin, WeeklyCheckinData } from '@/components/mobile/WeeklyCheckin';
import { MoneyJournal, JournalEntry } from '@/components/mobile/MoneyJournal';
import { NotificationSettings } from '@/components/mobile/NotificationSettings';
import { ProfileScreen } from '@/components/mobile/ProfileScreen';
import { SoftNudge, DeviationEvent } from '@/components/mobile/SoftNudge';
import { ImpulseBuysScreen } from '@/components/mobile/ImpulseBuysScreen';
import { InsightsScreen } from '@/components/mobile/InsightsScreen';
import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/contexts/AuthContext';
import {
  generateMockPatterns,
  generateMockInsights,
  generateHeatmapData,
} from '@/data/mockData';
import { InsightCard as InsightCardType, SpendingPattern, ContextTag } from '@/types/transaction';
import { toast } from 'sonner';
import { ClanSelection } from '@/components/mobile/ClanSelection';
import { EmotionalHeatmap, EmotionalDayData } from '@/components/mobile/EmotionalHeatmap';
import { ClanComparison } from '@/components/mobile/ClanComparison';

// Mock data generator for emotional heatmap
const generateMockEmotionalData = (): EmotionalDayData[] => {
  const data: EmotionalDayData[] = [];
  const start = new Date();
  start.setDate(start.getDate() - 35);

  const emotions: EmotionalDayData['primaryEmotion'][] = ['happy', 'stressed', 'impulsive', 'calm', 'regret', 'bored', 'neutral'];

  for (let i = 0; i < 35; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    data.push({
      date,
      primaryEmotion: emotions[Math.floor(Math.random() * emotions.length)],
      intensity: 0.3 + Math.random() * 0.7,
      spendAmount: Math.floor(Math.random() * 5000),
    });
  }
  return data;
};

// Mock data generators for features not yet fully synced to DB
const generateMockStories = (): MomentStory[] => [
  {
    id: '1',
    title: 'Friday Night Treats',
    narrative: "It looks like most of your 'treat yourself' spends happen on Fridays between 7–10 PM. This might be your way of winding down after a long work week.",
    patternType: 'food',
    heatmapData: { Mon: 1, Tue: 1, Wed: 2, Thu: 2, Fri: 5, Sat: 3, Sun: 2 },
    createdAt: new Date(),
    dismissed: false,
  },
];

const generateMockSeasons = (): SpendingSeason[] => [
  {
    id: '1',
    label: 'Heavy Social Month',
    description: 'This month, you shifted more of your money towards eating out and entertainment compared to the past 3 months.',
    startDate: new Date(),
    categoryChanges: { food: { change: 23, amount: 8500 }, entertainment: { change: 15, amount: 3200 }, shopping: { change: -12, amount: 2100 } },
    isCurrent: true,
  },
];

const Index = () => {
  const { profile, updateProfile } = useAuth();
  const { transactions, getStats } = useTransactions();
  const { totalSpent, categoryTotals } = getStats();

  const [activeTab, setActiveTab] = useState('overview');
  const [insights, setInsights] = useState<InsightCardType[]>(generateMockInsights());
  const [stories, setStories] = useState<MomentStory[]>(generateMockStories());
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [emotionCounts, setEmotionCounts] = useState<Record<string, number>>({});
  const [showEmotionTagger, setShowEmotionTagger] = useState(false);
  const [taggingTransaction, setTaggingTransaction] = useState<{ id: string; merchant: string; amount: number } | null>(null);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [currentDeviation, setCurrentDeviation] = useState<DeviationEvent | null>(null);
  const [weeklyCheckin, setWeeklyCheckin] = useState<WeeklyCheckinData | null>({
    id: '1',
    weekStart: new Date(Date.now() - 7 * 86400000),
    summary: 'Compared to your usual, this week you spent more on food delivery and less on transport.',
    categoryChanges: { food: { change: 35, amount: 4200 }, transport: { change: -15, amount: 1800 } },
  });

  const patterns = useMemo(() => generateMockPatterns(), []);
  const heatmapData = useMemo(() => generateHeatmapData(), []);
  const seasons = useMemo(() => generateMockSeasons(), []);
  const emotionalData = useMemo(() => generateMockEmotionalData(), []);

  // Benchmarking data based on category totals
  const benchmarkData = useMemo(() => {
    const categories = ['food', 'shopping', 'entertainment', 'transport', 'bills'];
    return categories.map(cat => ({
      category: cat.charAt(0).toUpperCase() + cat.slice(1),
      userAmount: categoryTotals[cat] || 0,
      clanAverage: (categoryTotals[cat] || 1500) * (0.7 + Math.random() * 0.6)
    }));
  }, [categoryTotals]);

  // Map categoryTotals to CategoryGrid format
  const categoryData = useMemo(() => {
    return Object.entries(categoryTotals).map(([name, amount]) => ({
      category: name as any,
      total: amount,
      percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
      trend: 0,
      transactionCount: transactions.filter(t => t.category === name).length
    }));
  }, [categoryTotals, totalSpent, transactions]);

  const impulseCount = useMemo(() =>
    transactions.filter(t => !t.is_recurring && t.amount < 1000 &&
      (t.time_of_day === 'late_night' || t.time_of_day === 'evening')).length,
    [transactions]);

  const handleInsightFeedback = (id: string, feedback: 'accurate' | 'not_quite') => {
    setInsights(prev => prev.map(insight => insight.id === id ? { ...insight, userFeedback: feedback } : insight));
    toast.success(feedback === 'accurate' ? 'Thanks! This helps improve your insights.' : "Got it! We'll refine this pattern.");
  };

  const handleStoryFeedback = (id: string, feedback: 'accurate' | 'not_quite') => {
    setStories(prev => prev.map(s => s.id === id ? { ...s, userFeedback: feedback } : s));
    toast.success('Feedback saved!');
  };

  const handleStoryDismiss = (id: string) => {
    setStories(prev => prev.map(s => s.id === id ? { ...s, dismissed: true } : s));
  };

  const handlePatternClick = (pattern: SpendingPattern) => {
    toast.info(`Viewing: ${pattern.title}`);
  };

  const handleAddTag = (transactionId: string, tag: ContextTag) => {
    toast.success('Context added!');
  };

  const handleEmotionTag = (tag: EmotionTag, note?: string) => {
    setEmotionCounts(prev => ({ ...prev, [tag.id]: (prev[tag.id] || 0) + 1 }));
    setShowEmotionTagger(false);
    setTaggingTransaction(null);
    toast.success(`Tagged as "${tag.label}"`);
  };

  const handleJournalEntry = (content: string, patternId?: string) => {
    const pattern = patterns.find(p => p.id === patternId);
    setJournalEntries(prev => [{ id: Date.now().toString(), content, patternId, patternTitle: pattern?.title, createdAt: new Date() }, ...prev]);
    toast.success('Journal entry saved!');
  };

  const handleCheckinRespond = (response: string, note?: string) => {
    setWeeklyCheckin(null);
    toast.success('Response saved!');
  };

  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
  };

  const handleClanSelect = async (clanId: string) => {
    await updateProfile({ clan_id: clanId, onboarding_completed: true });
    setActiveTab('behavior');
  };

  // Onboarding Check
  if (profile && !profile.onboarding_completed) {
    return <ClanSelection onSelect={handleClanSelect} />;
  }

  return (
    <div className="min-h-screen bg-background mesh-gradient flex flex-col">
      {activeTab !== 'profile' && (
        <MobileHeader
          onProfileClick={() => setActiveTab('profile')}
          onNotificationSettingsClick={() => setShowNotificationSettings(true)}
        />
      )}

      <main className="flex-1 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="space-y-6 sm:space-y-8 pb-24 sm:pb-28 pt-2">
            <QuickStats
              onNavigate={handleNavigate}
              totalSpent={totalSpent}
              impulseCount={impulseCount}
              patternCount={patterns.length}
              insightCount={insights.filter(i => !i.userFeedback).length}
            />
            {stories.filter(s => !s.dismissed).length > 0 && (
              <div className="px-4"><MomentStories stories={stories} onFeedback={handleStoryFeedback} onDismiss={handleStoryDismiss} /></div>
            )}
            <InsightCarousel insights={insights} onFeedback={handleInsightFeedback} />
            {Object.keys(emotionCounts).length > 0 && <div className="px-4"><EmotionSummary emotionCounts={emotionCounts} /></div>}
            {categoryData.length > 0 && <CategoryGrid data={categoryData as any} />}
            <MobileHeatmap data={heatmapData} />
          </div>
        )}
        {activeTab === 'behavior' && (
          <div className="space-y-8 pb-32 pt-4">
            <div className="px-6 mb-2">
              <h2 className="text-3xl font-black text-foreground italic tracking-tight">Your Psychology.</h2>
              <p className="text-muted-foreground text-xs uppercase tracking-widest font-bold mt-1">Deep behavioral analysis</p>
            </div>
            <EmotionalHeatmap data={emotionalData} />
            <ClanComparison clanName={profile?.clan_id || 'The Seeker'} data={benchmarkData} />
            <div className="px-6 mb-4">
              <h3 className="text-xl font-bold text-foreground tracking-tight uppercase italic">Detected <span className="text-primary">Patterns</span></h3>
            </div>
            <MobilePatternList patterns={patterns} onPatternClick={handlePatternClick} />
          </div>
        )}
        {activeTab === 'transactions' && (
          <MobileTransactionList
            transactions={transactions.map(t => ({
              id: t.id,
              amount: t.amount,
              merchant: t.merchant,
              category: t.category as any,
              timestamp: new Date(t.timestamp),
              timeOfDay: t.time_of_day as any,
              dayOfWeek: t.day_of_week as any,
              isRecurring: !!t.is_recurring
            }))}
            onAddTag={handleAddTag}
            onEmotionTag={(txn) => {
              setTaggingTransaction(txn);
              setShowEmotionTagger(true);
            }}
          />
        )}
        {activeTab === 'scan' && <MobileScanDocument />}
        {activeTab === 'ask' && <MobileAskAI />}
        {activeTab === 'profile' && <ProfileScreen />}
        {activeTab === 'seasons' && <SpendingSeasons seasons={seasons} />}
        {activeTab === 'checkin' && <WeeklyCheckin checkin={weeklyCheckin} onRespond={handleCheckinRespond} onDismiss={() => setWeeklyCheckin(null)} />}
        {activeTab === 'journal' && <MoneyJournal entries={journalEntries} patterns={patterns} onAddEntry={handleJournalEntry} onDeleteEntry={(id) => setJournalEntries(prev => prev.filter(e => e.id !== id))} />}

        {/* Navigable screens */}
        {activeTab === 'impulse' && <ImpulseBuysScreen transactions={transactions as any} onBack={() => setActiveTab('overview')} />}
        {activeTab === 'insights' && <InsightsScreen insights={insights} onBack={() => setActiveTab('overview')} onFeedback={handleInsightFeedback} />}
      </main>

      <MobileNavBar activeTab={activeTab} onTabChange={setActiveTab} />

      <EmotionTagger isOpen={showEmotionTagger} onClose={() => { setShowEmotionTagger(false); setTaggingTransaction(null); }} onSelectTag={handleEmotionTag} transactionMerchant={taggingTransaction?.merchant} transactionAmount={taggingTransaction?.amount} />
      <NotificationSettings
        isOpen={showNotificationSettings}
        onClose={() => setShowNotificationSettings(false)}
        preferences={profile?.notification_preferences || {
          weeklyDigest: true,
          softNudges: false,
          sensitivity: 'medium',
          mutedCategories: []
        }}
        onSave={(prefs) => toast.info('Update in profile instead')}
      />
      <SoftNudge deviation={currentDeviation} onAcknowledge={(id, resp, note) => { setCurrentDeviation(null); toast.success('Response saved!'); }} onDismiss={() => setCurrentDeviation(null)} onMuteCategory={(cat) => { setCurrentDeviation(null); toast.info(`${cat} alerts muted`); }} />
    </div>
  );
};

export default Index;
