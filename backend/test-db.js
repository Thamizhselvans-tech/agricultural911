require('dotenv').config();
const mongoose = require('mongoose');

async function check() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name).join(', '));
    
    // Check 'lands' collection
    const landsData = await mongoose.connection.db.collection('lands').find({}).limit(5).toArray();
    console.log('Sample from lands:', JSON.stringify(landsData, null, 2));

    // Wait, maybe the user imported into a different collection?
    for (const c of collections) {
      if (c.name !== 'lands' && c.name !== 'workers' && c.name !== 'crops' && c.name !== 'expenses') {
        const data = await mongoose.connection.db.collection(c.name).find({}).limit(2).toArray();
        if (data.length > 0 && data[0].surveyNumber) {
          console.log(`Found surveyNumber in collection ${c.name}:`, JSON.stringify(data, null, 2));
        }
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
