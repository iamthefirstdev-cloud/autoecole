export const LOCATIONS = [
    { id: 'ouaga', label: 'Ouagadougou' },
    { id: 'bobo', label: 'Bobo-Dioulasso' },
    { id: 'fada', label: 'Fada N\'Gourma' },
    { id: 'dedougou', label: 'Dédougou' },
    { id: 'koudougou', label: 'Koudougou' },
    { id: 'ziniare', label: 'Ziniaré' },
    { id: 'kaya', label: 'Kaya' },
    { id: 'banfora', label: 'Banfora' },
    { id: 'saaba', label: 'Saaba' },
];

export const normalizeNameForEmail = (name: string): string => {
    return name
        .toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/[^a-z0-9]/g, ''); // keep only alphanumeric
};

export const generateSecretaryEmail = (name: string, location: string): string => {
    return `${normalizeNameForEmail(name)}.${location}@prestige.bf`;
};
