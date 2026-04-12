# 🚀 Configuración de Push Notifications con Firebase Cloud Messaging (FCM) y Cloud Functions

Para poder enviar notificaciones push en tiempo real cada vez que un usuario interactúa en un círculo, vamos a delegar el envío a **Google Cloud Functions**. Esto garantiza que las claves secretas del lado del servidor estén protegidas y nos permite ejecutar lógica de backend (como actualizar un badge o determinar a quién enviar) de manera asíncrona.

## 🏗️ Diagrama de Arquitectura

```mermaid
sequenceDiagram
    participant UserA as Usuario (App)
    participant FS as Firestore (DB)
    participant CF as Cloud Function (onWrite)
    participant FCM as Firebase Cloud Messaging
    participant UserB as Miembros (App)

    UserA->>FS: 1. call sendMessage() (agrega a /messages)
    FS-->>CF: 2. Trigger firestore trigger (onCreate)
    CF->>FS: 3. Lee tokens fcm de los miembros del Círculo
    CF->>FCM: 4. admin.messaging().sendMulticast()
    FCM-->>UserB: 5. Entrega notificación Push
    UserB->>FS: 6. (Al abrir) chatService.markDMOsRead()
```

## 🛠 Pasos para Configurar Cloud Functions

### 1. Inicializar Firebase Functions en el Proyecto
Desde la raíz de la carpeta del proyecto Vidda App o un nuevo directorio `functions`, ejecuta:
```bash
firebase init functions
```
- Selecciona el proyecto de Firebase que estás utilizando.
- Elige **TypeScript** o **JavaScript** según tu preferencia.
- Instala las dependencias.

### 2. Escribir la Función
Edita el archivo `functions/src/index.ts` con la siguiente lógica:

```typescript
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

export const sendChatNotification = functions.firestore
  .document("circles/{circleId}/messages/{messageId}")
  .onCreate(async (snap, context) => {
    const newValue = snap.data();
    const circleId = context.params.circleId;

    // Obtenemos los datos del círculo
    const circleDoc = await admin.firestore().doc(`circles/${circleId}`).get();
    if (!circleDoc.exists) return;

    const circleData = circleDoc.data();
    const members: string[] = circleData?.members || [];

    // Excluimos al que envía
    const receivers = members.filter((uid) => uid !== newValue.senderId);
    if (receivers.length === 0) return;

    // Obtenemos los tokens de FCM de los usuarios receptores
    // *Asumiendo que guardamos el fcmToken en la colección 'users'*
    const tokens: string[] = [];
    for (const uid of receivers) {
      const userDoc = await admin.firestore().doc(`users/${uid}`).get();
      const token = userDoc.data()?.fcmToken;
      if (token) tokens.push(token);
    }

    if (tokens.length === 0) return;

    // Construimos la notificación
    const payload = {
      notification: {
        title: circleData?.type === 'group' ? circleData.name : newValue.senderName,
        body: newValue.text || `Envió un mensaje tipo: ${newValue.type}`,
      },
      data: {
        circleId: circleId,
        click_action: "FLUTTER_NOTIFICATION_CLICK" // O la acción específica si usas Capacitor Push Notifications 
      }
    };

    // Enviamos a través de FCM
    await admin.messaging().sendEachForMulticast({
      tokens,
      notification: payload.notification,
      data: payload.data
    });
  });
```

### 3. Modificaciones en el Cliente (Capacitor)
Debes asegurarte de que cuando el usuario se registre o inicie sesión, solicite permisos y guarde su token FCM en su documento de Firestore (`users/{userId}`):

```typescript
import { PushNotifications } from '@capacitor/push-notifications';

export const registerPush = async (userId: string) => {
   let permStatus = await PushNotifications.checkPermissions();
   if (permStatus.receive === 'prompt') {
       permStatus = await PushNotifications.requestPermissions();
   }
   if (permStatus.receive !== 'granted') return;

   await PushNotifications.register();
   
   PushNotifications.addListener('registration', async (token) => {
       // Guarda este token en Firestore: collections('users').doc(userId).update({ fcmToken: token.value })
   });
};
```

### 4. Desplegar la Función
Sube tu función a los servidores de Google:
```bash
firebase deploy --only functions
```

¡Con esto, cada vez que la app llame a `sendMessage` y escriba en la base de datos, Cloud Functions enviará de manera silenciosa las notificaciones push correspondientes!
