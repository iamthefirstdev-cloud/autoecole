import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Settings from './Settings';

describe('Settings Page', () => {
    it('renders all sections correctly', () => {
        render(<Settings />);

        expect(screen.getByText('Paramètres')).toBeInTheDocument();
        expect(screen.getByText('👤 Profil Utilisateur')).toBeInTheDocument();
        expect(screen.getByText('⚙️ Préférences Système')).toBeInTheDocument();
        expect(screen.getByText('ℹ️ À Propos')).toBeInTheDocument();
    });

    it('allows editing profile inputs', () => {
        render(<Settings />);

        const nameInput = screen.getByDisplayValue('Mr. Admin') as HTMLInputElement;
        fireEvent.change(nameInput, { target: { value: 'New Name' } });

        expect(nameInput.value).toBe('New Name');
    });

    it('allows changing dropdown preferences', () => {
        render(<Settings />);

        const langSelect = screen.getByDisplayValue('Français') as HTMLSelectElement;
        fireEvent.change(langSelect, { target: { value: 'English' } });

        expect(langSelect.value).toBe('English');
    });
});
