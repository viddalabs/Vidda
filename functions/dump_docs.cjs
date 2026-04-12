const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'vidda-4aca9' });
const db = admin.firestore();
async function run() {
  const snap = await db.collection('news_master').limit(5).get();
  snap.forEach(d => console.log(JSON.stringify(d.data())));
  process.exit(0);
}
run();
