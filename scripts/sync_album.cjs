const admin = require('firebase-admin');
const serviceAccount = require('../vidda-4aca9-firebase-adminsdk-vdy5s-6799052f55.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'vidda-4aca9.firebasestorage.app'
});

const db = admin.firestore();
const bucket = admin.storage().bucket();

async function syncHits() {
  const songs = [
    { name: 'Creyendo Lo Recibiré - Rebeca V.wav', title: 'Creyendo Lo Recibiré' },
    { name: 'Despertar - Rebeca V.wav', title: 'Despertar' },
    { name: 'El Refugio - Rebeca V.wav', title: 'El Refugio' },
    { name: 'El Reino Interior - Rebeca V.wav', title: 'El Reino Interior' },
    { name: 'El Umbral - Rebeca V.wav', title: 'El Umbral' },
    { name: 'Según tu fe - Rebeca V.wav', title: 'Según tu fe' },
    { name: 'Vuela alto - Rebeca V.wav', title: 'Vuela alto' }
  ];

  const hitsCol = db.collection('hits');
  
  // Clear existing
  const current = await hitsCol.get();
  for (const doc of current.docs) {
    await doc.ref.delete();
  }

  for (let i = 0; i < songs.length; i++) {
    const song = songs[i];
    const fileName = `musica/${song.name}`;
    const file = bucket.file(fileName);
    
    // Check if exists
    const [exists] = await file.exists();
    if (!exists) {
      console.log(`File ${fileName} not found in storage.`);
      continue;
    }

    const audioUrl = `https://firebasestorage.googleapis.com/v0/b/vidda-4aca9.firebasestorage.app/o/${encodeURIComponent(fileName)}?alt=media`;

    await hitsCol.add({
      title: song.title,
      author: 'Rebeca V.',
      genre: 'Celestial',
      audioUrl: audioUrl,
      thumbnail: '/rebeca_v_album.png',
      duration: '4:30', // Placeholder
      pubDate: '24 Mar 2026',
      order: i + 1
    });

    console.log(`Added: ${song.title}`);
  }
}

syncHits().then(() => process.exit());
