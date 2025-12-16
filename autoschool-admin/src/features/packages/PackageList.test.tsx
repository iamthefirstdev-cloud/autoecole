import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import PackageList from './PackageList';
import { supabase } from '../../lib/supabase';

vi.mock('../../lib/supabase', () => ({
    supabase: {
        from: vi.fn(),
    },
}));

describe('PackageList', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders package list correctly', async () => {
        const mockPackages = [
            { id: '1', name: 'Permis B', description: 'Standard', amount: 150000, is_active: true }
        ];

        const selectMock = vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: mockPackages, error: null }),
        });

        // @ts-ignore
        supabase.from.mockReturnValue({ select: selectMock });

        render(<PackageList />);

        await waitFor(() => {
            expect(screen.getByText('Permis B')).toBeInTheDocument();
            expect(screen.getByText('150 000 FCFA')).toBeInTheDocument();
        });
    });

    it('renders empty state', async () => {
        const selectMock = vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: [], error: null }),
        });

        // @ts-ignore
        supabase.from.mockReturnValue({ select: selectMock });

        render(<PackageList />);

        await waitFor(() => {
            expect(screen.getByText('Aucun forfait configuré')).toBeInTheDocument();
        });
    });
});
