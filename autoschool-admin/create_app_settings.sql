-- Create app_settings table
CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Policy for Public Read (Website needs this)
CREATE POLICY "Public read access" ON app_settings
    FOR SELECT
    USING (true);

-- Policy for Super Admin full access
CREATE POLICY "Super Admin full access" ON app_settings
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'super_admin'
        )
    );

-- Insert default WhatsApp number
INSERT INTO app_settings (key, value, description)
VALUES 
    ('whatsapp_phone', '22670121209', 'Numéro WhatsApp pour le contact et les inscriptions')
ON CONFLICT (key) DO NOTHING;
