
const CLOUD_NAME = 'du3v6dqcn';
// const UPLOAD_PRESET = 'autoschool_preset';
// Note: In a real production app, never expose API_SECRET on the client.
// However, for this specific admin-only internal tool requested by the user with provided credentials:
const API_KEY = '991645769638991';
const API_SECRET = 'AoLcddal-SGTI2ZFbxk2a9NDroo';

export const uploadToCloudinary = async (file: File): Promise<string> => {
    const timestamp = Math.round((new Date()).getTime() / 1000);

    // Generate signature for signed upload
    // Signature = hash(params + secret)
    // Param info: public_id, source, tags, timestamp, etc. sorted alphabetically
    const paramsToSign = `timestamp=${timestamp}${API_SECRET}`;
    const signature = await sha1(paramsToSign);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', API_KEY);
    formData.append('timestamp', timestamp.toString());
    formData.append('signature', signature);

    try {
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || 'Upload failed');
        }

        return data.secure_url;
    } catch (error) {
        console.error('Cloudinary upload error:', error);
        throw error;
    }
};

// Helper to calculate SHA1 signature
async function sha1(str: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-1', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
