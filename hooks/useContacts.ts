
import { useState, useCallback, useEffect } from 'react';
import { Contacts, Contact } from '@capacitor-community/contacts';
import { chatService } from '../services/chatService';
import { hashString, normalizePhone } from '../services/crypto';
import { UserProfile } from '../types';
import { Capacitor } from '@capacitor/core';

export interface ViddaContact extends Contact {
    isViddaUser: boolean;
    viddaUid?: string;
}

export const useContacts = () => {
    const [contacts, setContacts] = useState<ViddaContact[]>([]);
    const [viddaUsers, setViddaUsers] = useState<UserProfile[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [permissionStatus, setPermissionStatus] = useState<string>('unknown');

    const syncContacts = useCallback(async () => {
        if (!Capacitor.isNativePlatform()) {
            console.warn("Contacts sync only available on native platforms.");
            return;
        }

        setIsLoading(true);
        try {
            // 1. Check/Request Permission
            const perm = await Contacts.getPermissions();
            setPermissionStatus(perm.contacts);
            
            if (perm.contacts !== 'granted') {
                const req = await Contacts.requestPermissions();
                setPermissionStatus(req.contacts);
                if (req.contacts !== 'granted') return;
            }

            // 2. Fetch Contacts
            const result = await Contacts.getContacts({
                projection: {
                    name: true,
                    phones: true,
                }
            });

            // 3. Extract and Hash Phone Numbers
            const phoneMap = new Map<string, Contact>();
            const hashes: string[] = [];
            const hashToPhone = new Map<string, string>();

            for (const contact of result.contacts) {
                if (contact.phones && contact.phones.length > 0) {
                    for (const p of contact.phones) {
                        if (p.number) {
                            const normalized = normalizePhone(p.number);
                            const hash = await hashString(normalized);
                            hashes.push(hash);
                            hashToPhone.set(hash, p.number);
                            phoneMap.set(p.number, contact);
                        }
                    }
                }
            }

            // 4. Batch Match in Vidda DB (chatService handles batching)
            const matchedUsers = await chatService.matchUsersByPhoneHashes(hashes);
            setViddaUsers(matchedUsers);

            // 5. Merge Data
            const matchedUids = new Set(matchedUsers.map(u => u.uid));
            const matchedHashes = new Set(matchedUsers.map(u => u.phoneNumberHash));

            const finalContacts: ViddaContact[] = result.contacts.map(c => {
                let isVidda = false;
                let viddaUid = undefined;

                if (c.phones) {
                    for (const p of c.phones) {
                        if (p.number) {
                            const normalized = normalizePhone(p.number);
                            // We need to hash again or use the map. Map is better.
                            // But wait, matchedUsers have phoneNumberHash.
                            const user = matchedUsers.find(u => u.phoneNumberHash === hashToPhone.get(p.number)); // This logic is slightly flawed, fix below
                        }
                    }
                }

                // Correct merging logic
                const user = matchedUsers.find(u => {
                    return c.phones?.some(p => {
                        const h = hashToPhone.get(hashString_Sync(normalizePhone(p.number || ""))); // need sync or precomputed
                        return u.phoneNumberHash === h;
                    });
                });
                
                // Let's simplify: just check if any phone of the contact has a hash in the matched set
                const currentContactHashes = async () => {
                   const hs = [];
                   for(const p of c.phones || []) {
                       if(p.number) hs.push(await hashString(normalizePhone(p.number)));
                   }
                   return hs;
                };

                // Since we can't easily do async inside map, we'll do a second pass
                return { ...c, isViddaUser: false };
            });

            // Second pass for merging (async)
            const merged = await Promise.all(result.contacts.map(async (c) => {
                let viddaUid: string | undefined = undefined;
                if (c.phones) {
                    for (const p of c.phones) {
                        if (p.number) {
                            const h = await hashString(normalizePhone(p.number));
                            const match = matchedUsers.find(u => u.phoneNumberHash === h);
                            if (match) {
                                viddaUid = match.uid;
                                break;
                            }
                        }
                    }
                }
                return {
                    ...c,
                    isViddaUser: !!viddaUid,
                    viddaUid
                };
            }));

            setContacts(merged.sort((a, b) => (a.isViddaUser === b.isViddaUser) ? 0 : a.isViddaUser ? -1 : 1));

        } catch (e) {
            console.error("Error syncing contacts:", e);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        contacts,
        viddaUsers,
        isLoading,
        permissionStatus,
        syncContacts
    };
};
