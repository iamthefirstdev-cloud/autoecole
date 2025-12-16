import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import StudentForm from './StudentForm';
import { supabase } from '../../lib/supabase';


// Mock Supabase
vi.mock('../../lib/supabase', () => ({
    supabase: {
        auth: {
            getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'admin-id' } } }),
        },
        from: vi.fn(),
    },
}));

// Mock Toast
vi.mock('../../contexts/ToastContext', () => ({
    useToast: () => ({ showToast: vi.fn() }),
}));

describe('StudentForm', () => {
    const mockOnClose = vi.fn();
    const mockOnSuccess = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders correctly', () => {
        render(
            <StudentForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );
        expect(screen.getByText('Inscription Nouvel Élève')).toBeInTheDocument();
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
            <StudentForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );

        // Fill required fields
        fireEvent.change(screen.getByLabelText(/Nom Complet/i), { target: { value: 'Test Student' } });
        fireEvent.change(screen.getByLabelText(/Téléphone/i), { target: { value: '12345678' } });
        fireEvent.change(screen.getByLabelText(/Montant Total/i), { target: { value: '150000' } });

        // Submit
        const submitBtn = screen.getByText('Inscrire l\'Élève');
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(mockOnSuccess).toHaveBeenCalled();
            expect(mockOnClose).toHaveBeenCalled();
        });
    });
});
