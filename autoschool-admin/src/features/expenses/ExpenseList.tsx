import { useState, useEffect } from 'react';
import { supabase, type Expense } from '../../lib/supabase';
import { ShimmerTable } from '../../components/common/Shimmer';
import styles from '../students/StudentList.module.css';
import { LOCATIONS } from '../../lib/constants';
import ExpenseForm from './ExpenseForm';

import ExportButtons from '../../components/common/ExportButtons';

interface ExpenseListProps {
    onAddExpense?: () => void;
}

export default function ExpenseList({ onAddExpense }: ExpenseListProps) {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedLocation, setSelectedLocation] = useState('');
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [showForm, setShowForm] = useState(false);
    // const { role } = useAuth();

    useEffect(() => {
        fetchExpenses();
    }, [selectedLocation]);

    const fetchExpenses = async () => {
        try {
            setLoading(true);
            let query = supabase
                .from('expenses')
                .select(`
                    *,
                    creator:users!created_by(location)
                `)
                .order('date', { ascending: false });

            if (selectedLocation) {
                query = supabase
                    .from('expenses')
                    .select(`
                        *,
                        creator:users!inner(location)
                    `)
                    .eq('creator.location', selectedLocation)
                    .order('date', { ascending: false });
            }

            const { data, error } = await query;

            if (error) throw error;
            setExpenses(data || []);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        } finally {
            setLoading(false);
        }
    };

    const getCategoryLabel = (category: string) => {
        const labels = {
            fuel: 'Carburant',
            maintenance: 'Entretien',
            salary: 'Salaire',
            rent: 'Loyer',
            supplies: 'Fournitures',
            other: 'Autre'
        };
        return labels[category as keyof typeof labels] || category;
    };

    const formatAmount = (amount: number) => {
        return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('fr-FR');
    };

    const handleEdit = (expense: Expense) => {
        setEditingExpense(expense);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Supprimer cette dépense ?')) return;
        try {
            const { error } = await supabase.from('expenses').delete().eq('id', id);
            if (error) throw error;
            fetchExpenses();
        } catch (err: any) {
            console.error('Delete error:', err);
            alert("Erreur suppression: " + (err.message || 'Permission refusée'));
        }
    };

    const handleAddClick = () => {
        setEditingExpense(null);
        setShowForm(true);
    };

    // If onAddExpense is passed from parent (like dashboard), use it, otherwise use local form
    const handleNewExpense = () => {
        if (onAddExpense) {
            onAddExpense();
        } else {
            handleAddClick();
        }
    };

    return (
        <div className={styles.studentList}>
            <div className={styles.header}>
                <h2 className={styles.title}>Dépenses</h2>
                <div className={styles.actions}>
                    <ExportButtons
                        data={expenses}
                        title="Liste des Dépenses"
                        fileName="depenses_autoschool"
                        columns={[
                            { header: 'Date', key: 'date' },
                            { header: 'Catégorie', key: 'category' },
                            { header: 'Description', key: 'description' },
                            { header: 'Montant', key: 'amount' },
                            { header: 'Localité', key: 'creator.location' }
                        ]}
                    />
                    <div style={{
                        marginRight: '1rem',
                        padding: '0.5rem 1rem',
                        background: 'var(--color-surface)',
                        borderRadius: '0.5rem',
                        border: '1px solid var(--color-border)',
                        fontWeight: 600,
                        color: 'var(--color-error)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <span>Total Dépensé :</span>
                        <span>
                            {new Intl.NumberFormat('fr-FR').format(
                                expenses.reduce((sum, e) => sum + (e.amount || 0), 0)
                            )} FCFA
                        </span>
                    </div>
                    <select
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                        className={styles.searchInput}
                        style={{ width: 'auto', minWidth: '200px', cursor: 'pointer' }}
                    >
                        <option value="">📍 Toutes les localités</option>
                        {LOCATIONS.map(loc => (
                            <option key={loc.id} value={loc.id}>{loc.label}</option>
                        ))}
                    </select>
                    <button className={styles.addButton} onClick={handleNewExpense}>
                        <span>➕</span>
                        Nouvelle Dépense
                    </button>
                </div>
            </div>

            {loading ? (
                <ShimmerTable rows={5} />
            ) : expenses.length === 0 ? (
                <div className={styles.emptyState}>Aucune dépense enregistrée</div>
            ) : (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Catégorie</th>
                            <th>Description</th>
                            <th>Montant</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenses.map((expense) => (
                            <tr key={expense.id}>
                                <td>{formatDate(expense.date)}</td>
                                <td><span className={styles.permitBadge}>{getCategoryLabel(expense.category)}</span></td>
                                <td>{expense.description}</td>
                                <td style={{ color: 'var(--color-error)', fontWeight: 600 }}>{formatAmount(expense.amount)}</td>
                                <td>
                                    <button
                                        type="button"
                                        className={styles.editBtn}
                                        onClick={(e) => { e.stopPropagation(); handleEdit(expense); }}
                                        style={{ marginRight: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}
                                        title="Modifier"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        type="button"
                                        className={styles.deleteBtn}
                                        onClick={(e) => { e.stopPropagation(); handleDelete(expense.id); }}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                        title="Supprimer"
                                    >
                                        🗑️
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {showForm && (
                <ExpenseForm
                    onClose={() => { setShowForm(false); setEditingExpense(null); }}
                    onSuccess={() => { setShowForm(false); setEditingExpense(null); fetchExpenses(); }}
                    initialData={editingExpense}
                />
            )}
        </div>
    );
}
