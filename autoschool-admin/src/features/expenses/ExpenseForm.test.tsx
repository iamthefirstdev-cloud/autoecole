import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ExpenseForm from './ExpenseForm';
import { supabase } from '../../lib/supabase';


// Mock Supabase
vi.mock('../../lib/supabase', () => ({
    supabase: {
        from: vi.fn(),
    },
}));

// Mock Toast
vi.mock('../../contexts/ToastContext', () => ({
    useToast: () => ({ showToast: vi.fn() }),
}));

describe('ExpenseForm', () => {
    const mockOnClose = vi.fn();
    const mockOnSuccess = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders correctly', () => {
        render(
            <ExpenseForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );
        expect(screen.getByText('Enregistrer une Dépense')).toBeInTheDocument();
    });

    it('submits form correctly', async () => {
        // Setup Supabase Insert Mock
        // @ts-ignore
        supabase.from.mockReturnValue({
            insert: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    single: vi.fn().mockResolvedValue({ data: { id: '1' }, error: null }),
                }),
            }),
        });

        render(
            <ExpenseForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );

        // Fill form
        fireEvent.change(screen.getByPlaceholderText(/Description/i), { target: { value: 'Test Expense' } });
        fireEvent.change(screen.getByPlaceholderText(/Montant/i), { target: { value: '5000' } });

        // Select category (simplistic check for Select element)
        const select = screen.getByRole('combobox');
        fireEvent.change(select, { target: { value: 'fuel' } });

        // Submit
        const submitBtn = screen.getByText('Enregistrer');
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(mockOnSuccess).toHaveBeenCalled();
        });
    });
});
