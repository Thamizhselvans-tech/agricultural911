require('dotenv').config();
const mongoose = require('mongoose');
const Land = require('./models/Land');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await Land.deleteMany({});

  const lands = [
    {
      surveyNumber: 'SRV-001',
      ownerName: 'Rajan Patel',
      latitude: 21.1702,
      longitude: 72.8311,
      area: 5.5,
      areaUnit: 'acres',
      village: 'Kadodara',
      district: 'Surat',
      state: 'Gujarat',
      soilType: 'Black Cotton Soil',
      notes: 'Well irrigated, suitable for peanut and cotton.',
    },
    {
      surveyNumber: 'SRV-002',
      ownerName: 'Murugan Selvam',
      latitude: 11.0168,
      longitude: 76.9558,
      area: 3.2,
      areaUnit: 'acres',
      village: 'Avinashi',
      district: 'Coimbatore',
      state: 'Tamil Nadu',
      soilType: 'Red Loamy Soil',
      notes: 'Drip irrigation installed. Good for sugarcane.',
    },
    {
      surveyNumber: 'SRV-003',
      ownerName: 'Suresh Reddy',
      latitude: 17.385,
      longitude: 78.4867,
      area: 8.0,
      areaUnit: 'acres',
      village: 'Medchal',
      district: 'Hyderabad',
      state: 'Telangana',
      soilType: 'Deep Black Soil',
      notes: 'Borewell available. Suitable for rice and maize.',
    },
  ];

  await Land.insertMany(lands);
  console.log('✅ Seeded', lands.length, 'land records!');
  console.log('Survey numbers:', lands.map(l => l.surveyNumber).join(', '));
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
