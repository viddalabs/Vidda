
import { db } from "./firebase";
import { collection, query, where, getDocs, getDoc, doc, setDoc, deleteDoc, orderBy, Timestamp } from "firebase/firestore";
import { ChatMessage } from "../types";

export interface Conversation {
    id: string;
    title: string;
    messages: ChatMessage[];
    date: number; // timestamp
}

/**
 * Servicio de sincronización con la nube (Firebase Firestore)
 * Permite que los datos del usuario persistan tras desinstalar la app
 */
export const syncService = {
    /**
     * Guarda una conversación completa en Firestore vinculada al UID del usuario
     */
    saveConversation: async (userId: string, conversation: Conversation) => {
        try {
            const userConversationsRef = doc(db, "users", userId, "conversations", conversation.id);

            // Convertimos los timestamps de JS a Timestamps de Firebase para mejor ordenación en la nube
            const messagesToSync = conversation.messages.map(m => ({
                ...m,
                timestamp: m.timestamp instanceof Date ? m.timestamp : new Date(m.timestamp)
            }));

            await setDoc(userConversationsRef, {
                title: conversation.title,
                messages: messagesToSync,
                date: Timestamp.fromMillis(conversation.date),
                updatedAt: Timestamp.now()
            });
            console.log(`[Sync] Diálogo '${conversation.id}' guardado en la nube.`);
        } catch (error) {
            console.error("[Sync Error] No se pudo guardar la conversación:", error);
        }
    },

    /**
     * Recupera todas las conversaciones de un usuario desde Firestore
     */
    getConversations: async (userId: string): Promise<Conversation[]> => {
        try {
            const conversationsRef = collection(db, "users", userId, "conversations");
            const q = query(conversationsRef, orderBy("date", "desc"));
            const querySnapshot = await getDocs(q);

            const conversations: Conversation[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                conversations.push({
                    id: doc.id,
                    title: data.title,
                    messages: data.messages.map((m: any) => ({
                        ...m,
                        timestamp: m.timestamp.toDate ? m.timestamp.toDate() : new Date(m.timestamp)
                    })),
                    date: data.date.toMillis ? data.date.toMillis() : data.date
                });
            });
            return conversations;
        } catch (error) {
            console.error("[Sync Error] No se pudieron recuperar las conversaciones:", error);
            return [];
        }
    },

    /**
     * Elimina una conversación de Firestore
     */
    deleteConversation: async (userId: string, conversationId: string) => {
        try {
            const docRef = doc(db, "users", userId, "conversations", conversationId);
            await deleteDoc(docRef);
            console.log(`[Sync] Diálogo '${conversationId}' eliminado de la nube.`);
        } catch (error) {
            console.error("[Sync Error] No se pudo eliminar la conversación:", error);
        }
    },

    /**
     * Sincroniza todas las Huellas del usuario
     */
    saveHuellas: async (userId: string, huellas: any[]) => {
        try {
            const docRef = doc(db, "users", userId, "userData", "huellas");
            await setDoc(docRef, {
                list: huellas,
                updatedAt: Timestamp.now()
            });
        } catch (error) {
            console.error("[Sync Error] No se pudieron guardar las huellas:", error);
        }
    },

    /**
     * Recupera las Huellas desde la nube
     */
    getHuellas: async (userId: string): Promise<any[] | null> => {
        try {
            const docRef = doc(db, "users", userId, "userData", "huellas");
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                return docSnap.data().list;
            }
            return null;
        } catch (error) {
            console.error("[Sync Error] No se pudieron recuperar las huellas:", error);
            return null;
        }
    },

    /**
     * Sincroniza todas las entradas del Diario
     */
    saveJournal: async (userId: string, journalEntries: any[]) => {
        try {
            const docRef = doc(db, "users", userId, "userData", "journal");
            await setDoc(docRef, {
                list: journalEntries,
                updatedAt: Timestamp.now()
            });
        } catch (error) {
            console.error("[Sync Error] No se pudo guardar el diario:", error);
        }
    },

    /**
     * Recupera las entradas del Diario desde la nube
     */
    getJournal: async (userId: string): Promise<any[] | null> => {
        try {
            const docRef = doc(db, "users", userId, "userData", "journal");
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                return docSnap.data().list;
            }
            return null;
        } catch (error) {
            console.error("[Sync Error] No se pudo recuperar el diario:", error);
            return null;
        }
    }
};
