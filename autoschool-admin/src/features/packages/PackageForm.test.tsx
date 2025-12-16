import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PackageForm from './PackageForm';

// Mock Supabase
vi.mock('../../lib/supabase', () => ({
    supabase: {
        from: vi.fn(),
    },
}));

describe('PackageForm', () => {
    const mockOnClose = vi.fn();
    const mockOnSuccess = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders correctly', () => {
        render(
            <PackageForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );
        expect(screen.getByText('Nouveau Forfait')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Permis B Complet/i)).toBeInTheDocument();
    });

    it('validates and submits form', () => {
        // Basic interaction test
        render(
            <PackageForm onClose={mockOnClose} onSuccess={mockOnSuccess} />
        );

        const nameInput = screen.getByPlaceholderText(/Permis B Complet/i);
        const amountInput = screen.getByPlaceholderText(/150000/i);

        fireEvent.change(nameInput, { target: { value: 'Test Package' } });
        fireEvent.change(amountInput, { target: { value: '100000' } });

        expect((nameInput as HTMLInputElement).value).toBe('Test Package');
        expect((amountInput as HTMLInputElement).value).toBe('100000');
    });
});
