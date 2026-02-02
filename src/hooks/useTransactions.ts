
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface Transaction {
    id: string;
    amount: number;
    merchant: string;
    category: string;
    timestamp: string;
    time_of_day: string;
    day_of_week: string;
    is_recurring: boolean;
}

export function useTransactions() {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTransactions = async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('transactions')
                .select('*')
                .eq('user_id', user.id)
                .order('timestamp', { ascending: false });

            if (error) throw error;
            setTransactions(data || []);
        } catch (error: any) {
            console.error('Error fetching transactions:', error);
            toast.error('Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchTransactions();

            // Subscribe to real-time changes
            const channel = supabase
                .channel('transactions-realtime')
                .on(
                    'postgres_changes',
                    { event: '*', schema: 'public', table: 'transactions', filter: `user_id=eq.${user.id}` },
                    () => {
                        fetchTransactions();
                    }
                )
                .subscribe();

            return () => {
                supabase.removeChannel(channel);
            };
        }
    }, [user]);

    const addTransaction = async (tx: Omit<Transaction, 'id'>) => {
        if (!user) return;
        try {
            const { error } = await supabase
                .from('transactions')
                .insert([{ ...tx, user_id: user.id }]);
            if (error) throw error;
        } catch (error: any) {
            toast.error(error.message || 'Failed to add transaction');
        }
    };

    const getStats = () => {
        const totalSpent = transactions.reduce((sum, tx) => sum + Number(tx.amount), 0);
        const categoryTotals = transactions.reduce((acc, tx) => {
            const cat = tx.category.toLowerCase();
            acc[cat] = (acc[cat] || 0) + Number(tx.amount);
            return acc;
        }, {} as Record<string, number>);

        return { totalSpent, categoryTotals };
    };

    return { transactions, loading, addTransaction, getStats, refresh: fetchTransactions };
}
