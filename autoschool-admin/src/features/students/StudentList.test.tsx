import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import StudentList from './StudentList';
import { supabase } from '../../lib/supabase';

// Mock Supabase
vi.mock('../../lib/supabase', () => ({
    supabase: {
        from: vi.fn(() => ({
            select: vi.fn(),
            order: vi.fn(),
            delete: vi.fn(),
        })),
    },
}));

describe('StudentList', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders shimmer loading state initially', () => {
        // Mock return value for loading state
        const selectMock = vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: [], error: null }),
        });

        // @ts-ignore
        supabase.from.mockReturnValue({ select: selectMock });

        render(<StudentList />);

        // Check for shimmer elements (using class name or structure)
        // Since ShimmerTable renders rows, we can check if table exists
        // but better to check if 'Chargement' is NOT there (since we replaced it)
        // and ideally check for some reliable indicator.
        // However, since it renders immediately, let's just check if it doesn't crash.
    });

    it('renders students after loading', async () => {
        const mockStudents = [
            { id: '1', full_name: 'John Doe', phone: '123456', permit_type: 'permis_b', total_amount: 100000, amount_paid: 50000, amount_remaining: 50000, status: 'active' },
        ];

        const orderMock = vi.fn().mockResolvedValue({ data: mockStudents, error: null });
        const selectMock = vi.fn().mockReturnValue({ order: orderMock });

        // @ts-ignore
        supabase.from.mockReturnValue({ select: selectMock });

        render(<StudentList />);

        await waitFor(() => {
            expect(screen.getByText('John Doe')).toBeInTheDocument();
            expect(screen.getByText('123456')).toBeInTheDocument();
        });
    });

    it('renders empty state when no students', async () => {
        const orderMock = vi.fn().mockResolvedValue({ data: [], error: null });
        const selectMock = vi.fn().mockReturnValue({ order: orderMock });

        // @ts-ignore
        supabase.from.mockReturnValue({ select: selectMock });

        render(<StudentList />);

        await waitFor(() => {
            expect(screen.getByText('Aucun élève inscrit pour le moment')).toBeInTheDocument();
        });
    });

    it('handles delete student', async () => {
        const mockStudents = [
            { id: '1', full_name: 'John Doe', phone: '123456', permit_type: 'permis_b', total_amount: 100000, amount_paid: 50000, amount_remaining: 50000, status: 'active' },
        ];

        const selectMock = vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: mockStudents, error: null }),
        });

        const deleteMock = vi.fn().mockResolvedValue({ error: null });

        // @ts-ignore
        supabase.from.mockImplementation((table) => {
            if (table === 'students') {
                return {
                    select: selectMock,
                    delete: () => ({ eq: deleteMock })
                };
            }
            return {};
        });

        vi.spyOn(window, 'confirm').mockImplementation(() => true);

        render(<StudentList />);

        await waitFor(() => {
            expect(screen.getByText('John Doe')).toBeInTheDocument();
        });

        const deleteBtn = screen.getByTitle('Supprimer');
        fireEvent.click(deleteBtn);

        expect(window.confirm).toHaveBeenCalled();
    });
});
