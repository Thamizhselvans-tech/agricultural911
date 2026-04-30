require('dotenv').config();
const mongoose = require('mongoose');

async function fix() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    const db = mongoose.connection.db;
    
    // Find all collections
    const cols = await db.listCollections().toArray();
    
    for (const c of cols) {
      const data = await db.collection(c.name).find({}).limit(5).toArray();
      if (data.length > 0) {
        console.log(`\n--- Collection: ${c.name} ---`);
        console.log(JSON.stringify(data, null, 2));
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}
fix();
