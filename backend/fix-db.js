require('dotenv').config();
const mongoose = require('mongoose');

async function fixDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // Check if there is a collection that is not 'lands' that contains survey numbers
    const collections = await db.listCollections().toArray();
    let targetCollection = 'lands';

    for (const c of collections) {
      const sample = await db.collection(c.name).findOne({ surveyNumber: { $exists: true } });
      if (sample && c.name !== 'lands' && c.name !== 'crops' && c.name !== 'workers') {
        console.log(`⚠️ Found survey data in wrong collection: '${c.name}'. Moving it to 'lands'...`);
        
        // Move documents to lands
        const allDocs = await db.collection(c.name).find({}).toArray();
        if (allDocs.length > 0) {
            await db.collection('lands').insertMany(allDocs);
            await db.collection(c.name).drop();
            console.log(`✅ Moved ${allDocs.length} records to 'lands' collection.`);
        }
      }
    }

    // Now fix the data inside 'lands'
    const lands = await db.collection('lands').find({}).toArray();
    let fixedCount = 0;

    for (const land of lands) {
      let needsUpdate = false;
      let updateDoc = {};

      // 1. Fix lat/lng to latitude/longitude
      if (land.lat !== undefined && land.latitude === undefined) {
        updateDoc.latitude = land.lat;
        needsUpdate = true;
      }
      if (land.lng !== undefined && land.longitude === undefined) {
        updateDoc.longitude = land.lng;
        needsUpdate = true;
      }

      // 2. Fix literal quotes in surveyNumber
      if (land.surveyNumber && land.surveyNumber.includes('"')) {
        updateDoc.surveyNumber = land.surveyNumber.replace(/"/g, '');
        needsUpdate = true;
      }
      
      // Fix literal quotes in ownerName
      if (land.ownerName && land.ownerName.includes('"')) {
        updateDoc.ownerName = land.ownerName.replace(/"/g, '');
        needsUpdate = true;
      }

      if (needsUpdate) {
        // Also remove the old lat/lng fields
        const unsetDoc = {};
        if (land.lat !== undefined) unsetDoc.lat = "";
        if (land.lng !== undefined) unsetDoc.lng = "";

        const updateOperation = { $set: updateDoc };
        if (Object.keys(unsetDoc).length > 0) {
          updateOperation.$unset = unsetDoc;
        }

        await db.collection('lands').updateOne(
          { _id: land._id },
          updateOperation
        );
        fixedCount++;
      }
    }

    console.log(`✅ Successfully fixed ${fixedCount} records in your database!`);
    console.log('You can now search for 105E or 127B in your app.');

  } catch (err) {
    console.error('❌ Error fixing database:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

fixDatabase();
