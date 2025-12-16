import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SecretaryForm from './SecretaryForm';

// Mock contexts
vi.mock('../../contexts/ToastContext', () => ({
    useToast: () => ({ showToast: vi.fn() }),
}));

// Mock Supabase to check if it's called (even if we don't fully implement auth creation)
vi.mock('../../lib/supabase', () => ({
    supabase: {
        auth: {
            getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'admin-id' } } }),
        },
        from: vi.fn(),
    },
}));

describe('SecretaryForm', () => {
    const mockOnClose = vi.fn();
    const mockOnSuccess = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        // Spy on alert to prevent jsdom error
        vi.spyOn(window, 'alert').mockImplementation(() => { });
    });

    it('renders form elements correctly', () => {
        render(
            <SecretaryForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );

        expect(screen.getByText('Ajouter une Secrétaire')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Sophie/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/sophie@prestige.bf/i)).toBeInTheDocument();
    });

    it('handles input changes', () => {
        render(
            <SecretaryForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );

        const nameInput = screen.getByPlaceholderText(/Sophie/i) as HTMLInputElement;
        fireEvent.change(nameInput, { target: { value: 'New Secretary' } });
        expect(nameInput.value).toBe('New Secretary');
    });

    it('shows demo alert on submit', () => {
        render(
            <SecretaryForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );

        const nameInput = screen.getByPlaceholderText(/Sophie/i);
        const emailInput = screen.getByPlaceholderText(/sophie@prestige.bf/i);
        const passwordInput = screen.getByPlaceholderText(/\*\*\*\*\*\*/i);

        fireEvent.change(nameInput, { target: { value: 'Demo User' } });
        fireEvent.change(emailInput, { target: { value: 'demo@test.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });

        const submitBtn = screen.getByText('Créer le compte');
        fireEvent.click(submitBtn);

        expect(window.alert).toHaveBeenCalled();
    });
});
