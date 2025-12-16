import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Stats {
    totalStudents: number;
    totalExams: number;
    monthlyRevenue: number;
    unpaidCount: number;
    monthlyExpenses: number;
    successRate: number;
    loading: boolean;
}





export function useStats() {
    const { user, role } = useAuth();
    const [stats, setStats] = useState<Stats>({
        totalStudents: 0,
        totalExams: 0,
        monthlyRevenue: 0,
        unpaidCount: 0,
        monthlyExpenses: 0,
        successRate: 0,
        loading: true,
    });

    useEffect(() => {
        if (user) {
            fetchStats();
        }
    }, [user, role]);

    const fetchStats = async () => {
        try {
            if (!user) return;

            const now = new Date();
            const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

            // Prepare base queries
            let studentsQuery = supabase.from('students').select('*', { count: 'exact', head: true }).eq('status', 'active');
            let examsQuery = supabase.from('exams').select('*', { count: 'exact', head: true }).gte('scheduled_date', firstDayOfMonth);
            let paymentsQuery = supabase.from('payments').select('amount').gte('payment_date', firstDayOfMonth.split('T')[0]);
            let unpaidQuery = supabase.from('students').select('*', { count: 'exact', head: true }).gt('amount_remaining', 0);
            let expensesQuery = supabase.from('expenses').select('amount').gte('date', firstDayOfMonth.split('T')[0]);
            let successQuery = supabase.from('exams').select('status').in('status', ['passed', 'failed']);

            // Apply filters for Secretary
            // "Elle doit voir uniquement ce qu'elle a renseigné"
            if (role === 'secretary') {
                studentsQuery = studentsQuery.eq('enrolled_by', user.id);
                // For exams, show exams created by her OR for her students? 
                // Suggestion: created_by her (exams she programmed)
                examsQuery = examsQuery.eq('created_by', user.id);
                paymentsQuery = paymentsQuery.eq('received_by', user.id);
                unpaidQuery = unpaidQuery.eq('enrolled_by', user.id);
                expensesQuery = expensesQuery.eq('created_by', user.id);
                successQuery = successQuery.eq('created_by', user.id);
            }

            // Execute queries in parallel
            const [
                { count: studentCount },
                { count: examCount },
                { data: payments },
                { count: unpaidCount },
                { data: expenses },
                { data: completedExams }
            ] = await Promise.all([
                studentsQuery,
                examsQuery,
                paymentsQuery,
                unpaidQuery,
                expensesQuery,
                successQuery
            ]);

            const revenue = payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
            const totalExpenses = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;

            const passedCount = completedExams?.filter(e => e.status === 'passed').length || 0;
            const totalCompleted = completedExams?.length || 1;
            const successRate = completedExams?.length ? Math.round((passedCount / totalCompleted) * 100) : 0;

            setStats({
                totalStudents: studentCount || 0,
                totalExams: examCount || 0,
                monthlyRevenue: revenue,
                unpaidCount: unpaidCount || 0,
                monthlyExpenses: totalExpenses,
                successRate,
                loading: false,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
            setStats(prev => ({ ...prev, loading: false }));
        }
    };

    return stats;
}
