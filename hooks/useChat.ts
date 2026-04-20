
import { useState, useEffect, useCallback, useRef } from 'react';
import { chatService, Message, Circle } from '../services/chatService';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';

export const useChat = (circleId: string | undefined, userId: string | undefined, userName: string) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [circle, setCircle] = useState<Circle | null>(null);
    const [loading, setLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [typingUser, setTypingUser] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);

    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // 2. Subscribe to Circle Details
    useEffect(() => {
        if (!circleId) return;
        
        const unsub = onSnapshot(doc(db, "circles", circleId), (docSnap) => {
            if (docSnap.exists()) {
                setCircle({ id: docSnap.id, ...docSnap.data() } as Circle);
            }
        });

        return () => unsub();
    }, [circleId]);

    // 1. Subscribe to Messages
    useEffect(() => {
        if (!circleId || !userId) return;

        const unsub = chatService.subscribeMessages(circleId, userId, (msgs) => {
            setMessages(msgs);
            setLoading(false);
            if (msgs.length < 30) setHasMore(false);
        }, (error) => {
            console.error("Subscription error:", error);
            setLoading(false); // Evitar carga infinita ante error
        });

        const unsubTyping = chatService.subscribeTyping(circleId, userId, (name) => {
            setTypingUser(name);
        });

        // Load circle info (we might need to add a getCircle method to chatService or just wait for subscription)
        // For now, assume we'll add getCircle later or pass it in.

        return () => {
            unsub();
            unsubTyping();
        };
    }, [circleId, userId]);

    // 2. Load More (Pagination)
    const loadMore = useCallback(async () => {
        if (!circleId || !userId || isLoadingMore || !hasMore || messages.length === 0) return;

        setIsLoadingMore(true);
        try {
            const firstMsgId = messages[0].id;
            const olderMessages = await chatService.loadMoreMessages(circleId, userId, firstMsgId);
            
            if (olderMessages.length === 0) {
                setHasMore(false);
            } else {
                setMessages(prev => {
                    const existingIds = new Set(prev.map(m => m.id));
                    const uniqueOlder = olderMessages.filter(m => !existingIds.has(m.id));
                    return [...uniqueOlder, ...prev];
                });
                if (olderMessages.length < 30) setHasMore(false);
            }
        } catch (e) {
            console.error("Error loading more messages:", e);
        } finally {
            setIsLoadingMore(false);
        }
    }, [circleId, userId, isLoadingMore, hasMore, messages]);

    // 3. Send Message
    const sendMessage = useCallback(async (text: string, type: Message['type'] = 'text', extras?: any) => {
        if (!circleId || !userId || !text.trim()) return;

        try {
            const msgId = await chatService.sendMessage(circleId, {
                senderId: userId,
                senderName: userName,
                text,
                type,
                extras
            });
            return msgId;
        } catch (e) {
            console.error("Error sending message:", e);
            throw e;
        }
    }, [circleId, userId, userName]);

    // 4. Typing Status
    const setTyping = useCallback(() => {
        if (!circleId || !userId) return;

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

        chatService.setTypingStatus(circleId, userId, userName);

        typingTimeoutRef.current = setTimeout(() => {
            // Firestore status will naturally expire based on our 3s filter in subscribeTyping
        }, 1000);
    }, [circleId, userId, userName]);

    // 5. Join Prayer
    const joinPrayer = useCallback(async (messageId: string) => {
        if (!circleId || !userId) return;
        try {
            await chatService.joinPrayer(circleId, messageId, userId);
        } catch (e) {
            console.error("Error joining prayer:", e);
        }
    }, [circleId, userId]);

    // 6. Mark Read
    useEffect(() => {
        if (circleId && userId && messages.length > 0) {
            chatService.markDMOsRead(circleId, userId);
        }
    }, [circleId, userId, messages.length]);

    return {
        messages,
        circle,
        setCircle,
        loading,
        isLoadingMore,
        typingUser,
        loadMore,
        sendMessage,
        setTyping,
        joinPrayer,
        hasMore
    };
};
