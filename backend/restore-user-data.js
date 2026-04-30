require('dotenv').config();
const mongoose = require('mongoose');
const Land = require('./models/Land');

async function restoreUserLands() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const userLands = [
      { surveyNumber: '127B', latitude: 11.2352, longitude: 79.5652, ownerName: 'Deepak' },
      { surveyNumber: '105E', latitude: 11.2305, longitude: 79.5605, ownerName: 'Praveen' },
      { surveyNumber: '114D', latitude: 11.2324, longitude: 79.5624, ownerName: 'Rajini' },
      { surveyNumber: '116A', latitude: 11.2331, longitude: 79.5631, ownerName: 'Gopi' },
      { surveyNumber: '119D', latitude: 11.2334, longitude: 79.5634, ownerName: 'Ravi' }
    ];

    let added = 0;
    for (const land of userLands) {
      const exists = await Land.findOne({ surveyNumber: land.surveyNumber });
      if (!exists) {
        await Land.create(land);
        added++;
      }
    }

    console.log(`✅ Restored ${added} of your specific land records in the proper format!`);
    console.log('You can now search for 105E or 127B in your app.');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

restoreUserLands();
