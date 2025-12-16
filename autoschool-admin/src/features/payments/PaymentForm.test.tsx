import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PaymentForm from './PaymentForm';


// Mock Supabase
vi.mock('../../lib/supabase', () => ({
    supabase: {
        auth: {
            getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'admin-id' } } }),
        },
        from: vi.fn(),
    },
}));

describe('PaymentForm', () => {
    const mockOnClose = vi.fn();
    const mockOnSuccess = vi.fn();
    const props = {
        studentId: '123',
        studentName: 'John Doe',
        remainingAmount: 50000,
        onClose: mockOnClose,
        onSuccess: mockOnSuccess
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders correctly', () => {
        render(<PaymentForm {...props} />);
        expect(screen.getByText('Nouveau Paiement')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('prevents payment greater than remaining amount', async () => {
        vi.spyOn(window, 'alert').mockImplementation(() => { });

        render(<PaymentForm {...props} />);

        const amountInput = screen.getByPlaceholderText(/Ex: 5000/i);
        fireEvent.change(amountInput, { target: { value: '60000' } });

        const submitBtn = screen.getByText('Encaisser');
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(window.alert).toHaveBeenCalledWith('Le montant ne peut pas être supérieur au reste à payer.');
        });
    });
});
