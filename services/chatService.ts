
import { 
    collection, 
    addDoc, 
    query, 
    onSnapshot, 
    orderBy, 
    Timestamp, 
    getDocs, 
    where, 
    doc, 
    updateDoc, 
    increment, 
    arrayUnion,
    getDoc,
    setDoc,
    limit,
    startAfter
} from "firebase/firestore";
import { db } from "./firebase";

export interface Message {
    id: string;
    senderId: string;
    senderName: string;
    text: string;
    timestamp: any;
    type: 'text' | 'verse' | 'prayer' | 'blessing' | 'image' | 'audio_memo';
    isMe: boolean;
    status?: 'sent' | 'delivered' | 'read';
    replyToId?: string;
    extras?: {
        verseReference?: string;
        verseContent?: string;
        prayerCount?: number;
        joinedUsers?: string[];
        blessingTitle?: string;
        blessingType?: string;
        mediaUrl?: string;
        duration?: number;
    };
}

export interface Circle {
    id: string;
    name: string;
    description: string;
    type: 'group' | 'individual';
    members: string[];
    lastMessage?: string;
    lastMessageTime?: any;
    icon?: string;
    iconColor?: string;
    bgIcon?: string;
    isDM?: boolean;
    lastReadTime?: Record<string, Timestamp>;
}


export const chatService = {
    /**
     * Creates a new circle or direct chat
     */
    createCircle: async (data: Partial<Circle>) => {
        const circlesRef = collection(db, "circles");
        const newCircle = {
            ...data,
            createdAt: Timestamp.now(),
            members: data.members || [],
            lastMessage: "",
            lastMessageTime: Timestamp.now()
        };
        const docRef = await addDoc(circlesRef, newCircle);
        return docRef.id;
    },

    /**
     * Sends a message to a circle
     */
    sendMessage: async (circleId: string, messageData: Partial<Message>) => {
        const messagesRef = collection(db, "circles", circleId, "messages");
        
        const newMessage = {
            ...messageData,
            text: messageData.text || "",
            timestamp: Timestamp.now(),
            type: messageData.type || 'text',
            status: messageData.status || 'sent'
        };

        const docRef = await addDoc(messagesRef, newMessage);

        // Update circle last message
        const circleRef = doc(db, "circles", circleId);
        await updateDoc(circleRef, {
            lastMessage: messageData.type === 'text' ? messageData.text : `[${messageData.type}]`,
            lastMessageTime: Timestamp.now()
        });

        return docRef.id;
    },

    /**
     * Subscribes to messages in a circle with limit
     */
    subscribeMessages: (circleId: string, userId: string, callback: (messages: Message[]) => void, onError?: (error: any) => void) => {
        const messagesRef = collection(db, "circles", circleId, "messages");
        const q = query(
            messagesRef, 
            orderBy("timestamp", "asc")
        );

        return onSnapshot(q, (snapshot) => {
            const messages: Message[] = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    // Blindaje total contra datos corruptos o nulos
                    timestamp: data.timestamp || { toDate: () => new Date() },
                    isMe: (data.senderId && userId) ? data.senderId.toString() === userId.toString() : false
                } as Message;
            });
            callback(messages);
        }, (error) => {
            if (onError) onError(error);
        });
    },

    /**
     * Loads previous messages based on last visible doc id
     */
    loadMoreMessages: async (circleId: string, userId: string, firstVisibleDocId: string) => {
        const messagesRef = collection(db, "circles", circleId, "messages");
        const firstDocRef = await getDoc(doc(db, "circles", circleId, "messages", firstVisibleDocId));
        
        if (!firstDocRef.exists()) return [];

        const q = query(
             messagesRef, 
             orderBy("timestamp", "desc"), 
             startAfter(firstDocRef), 
             limit(30)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => {
             const data = doc.data();
             return {
                 id: doc.id,
                 ...data,
                 isMe: data.senderId === userId
             } as Message;
        }).reverse();
    },

    /**
     * Marks messages as read for a user in a circle
     */
    markDMOsRead: async (circleId: string, userId: string) => {
        const circleRef = doc(db, "circles", circleId);
        await updateDoc(circleRef, {
             [`lastReadTime.${userId}`]: Timestamp.now()
        });
    },

    /**
     * Sets writing status for a user
     */
    setTypingStatus: async (circleId: string, userId: string, userName: string) => {
         const typingRef = doc(db, "circles", circleId, "typing", userId);
         await setDoc(typingRef, {
              userName,
              timestamp: Timestamp.now()
         });
    },

    /**
     * Listen to who is typing
     */
    subscribeTyping: (circleId: string, currentUserId: string, callback: (userName: string | null) => void) => {
         const typingCol = collection(db, "circles", circleId, "typing");
         return onSnapshot(typingCol, (snapshot) => {
              const now = Date.now();
              const typers = snapshot.docs
                   .map(d => ({ id: d.id, ...d.data() } as any))
                   .filter((t: any) => t.id !== currentUserId && (t.timestamp && now - t.timestamp.toMillis() < 3000));
              if (typers.length > 0) {
                   callback(typers[0].userName);
              } else {
                   callback(null);
              }
         });
    },

    /**
     * Subscribes to circles the user is member of
     */
    subscribeCircles: (userId: string, callback: (circles: Circle[]) => void) => {
        const circlesRef = collection(db, "circles");
        const q = query(circlesRef, where("members", "array-contains", userId));

        return onSnapshot(q, (snapshot) => {
            const circles: Circle[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Circle));
            callback(circles);
        });
    },

    /**
     * Joins a prayer request
     */
    joinPrayer: async (circleId: string, messageId: string, userId: string) => {
        const msgRef = doc(db, "circles", circleId, "messages", messageId);
        
        // Use a transaction or increment + arrayUnion
        await updateDoc(msgRef, {
            "extras.prayerCount": increment(1),
            "extras.joinedUsers": arrayUnion(userId)
        });
    },

    /**
     * Finds or creates a DM conversation between two users
     */
    getOrCreateDM: async (myId: string, otherId: string, otherName: string) => {
        const circlesRef = collection(db, "circles");
        const q = query(circlesRef, 
            where("type", "==", "individual"), 
            where("members", "array-contains", myId)
        );
        
        const snapshot = await getDocs(q);
        const existing = snapshot.docs.find(doc => doc.data().members.includes(otherId));
        
        if (existing) return existing.id;

        // Create new DM
        return await chatService.createCircle({
            name: otherName,
            type: 'individual',
            members: [myId, otherId],
            icon: 'person',
            bgIcon: 'bg-white/5',
            iconColor: 'text-white/30'
        });
    },
    
    /**
     * Matches a list of phone volume hashes against the registered users
     */
    matchUsersByPhoneHashes: async (hashes: string[]) => {
        if (hashes.length === 0) return [];
        
        const usersRef = collection(db, "users");
        const results: UserProfile[] = [];
        
        // Firestore 'in' queries are limited to 30 items
        const BATCH_SIZE = 30;
        for (let i = 0; i < hashes.length; i += BATCH_SIZE) {
            const batch = hashes.slice(i, i + BATCH_SIZE);
            const q = query(usersRef, where("phoneNumberHash", "in", batch));
            const snapshot = await getDocs(q);
            snapshot.docs.forEach(doc => {
                results.push({ uid: doc.id, ...doc.data() } as UserProfile);
            });
        }
        
        return results;
    }
};
