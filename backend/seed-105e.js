require('dotenv').config();
const mongoose = require('mongoose');
const Land = require('./models/Land');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const surveyNumber = '105E';
    const exists = await Land.findOne({ surveyNumber });
    
    if (exists) {
      console.log('Record 105E already exists.');
    } else {
      const newLand = new Land({
        surveyNumber,
        ownerName: 'Ramachandran',
        areaAcres: 5.2,
        location: 'Coimbatore District',
        soilType: 'Red Soil',
        lat: 11.0168,
        lng: 76.9558,
      });
      await newLand.save();
      console.log('Successfully inserted land record 105E');
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    mongoose.disconnect();
  }
}

seed();
