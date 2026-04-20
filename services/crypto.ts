
/**
 * Generates a SHA-256 hash of a string.
 * Used for matching phone numbers without storing them in plain text on the backend.
 */
export async function hashString(text: string): Promise<string> {
    const msgUint8 = new TextEncoder().encode(text.trim().replace(/\s+/g, ''));
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

/**
 * Normalizes a phone number (removes non-digits except +)
 */
export function normalizePhone(phone: string): string {
    return phone.replace(/[^\d+]/g, '');
}
