require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Produce = require('../models/Produce');
const Order = require('../models/Order');

async function seed() {
  await connectDB();

  await Promise.all([
    Order.deleteMany({}),
    Produce.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [ramesh, lakshmi, anita] = await User.create([
    {
      name: 'Ramesh Patel',
      email: 'ramesh@farm.test',
      password: 'password123',
      role: 'farmer',
      farmName: 'Green Valley Organics',
      location: 'Nashik, Maharashtra',
      phone: '+91 98765 43210',
    },
    {
      name: 'Lakshmi Devi',
      email: 'lakshmi@farm.test',
      password: 'password123',
      role: 'farmer',
      farmName: 'Kaveri Harvest Collective',
      location: 'Mysuru, Karnataka',
      phone: '+91 98220 11445',
    },
    {
      name: 'Anita Sharma',
      email: 'anita@buyer.test',
      password: 'password123',
      role: 'buyer',
      location: 'Pune, Maharashtra',
      phone: '+91 97654 22334',
    },
  ]);

  const produceItems = await Produce.create([
    {
      farmer: ramesh._id,
      cropName: 'Organic Red Onions',
      category: 'Vegetables',
      quantity: 250,
      unit: 'kg',
      pricePerUnit: 38,
      harvestDate: new Date('2026-12-05'),
      location: 'Nashik, Maharashtra',
      isOrganic: true,
      description: 'Sun-cured Nashik red onions harvested this week, graded for retail.',
    },
    {
      farmer: ramesh._id,
      cropName: 'Sharbati Wheat',
      category: 'Grains',
      quantity: 45,
      unit: 'quintal',
      pricePerUnit: 2950,
      harvestDate: new Date('2026-11-28'),
      location: 'Nashik, Maharashtra',
      isOrganic: false,
      description: 'Clean, moisture-tested golden Sharbati wheat packed in 50kg sacks.',
    },
    {
      farmer: lakshmi._id,
      cropName: 'Nanjangud Rasabale Bananas',
      category: 'Fruits',
      quantity: 8,
      unit: 'crate',
      pricePerUnit: 680,
      harvestDate: new Date('2026-12-08'),
      location: 'Mysuru, Karnataka',
      isOrganic: true,
      description: 'GI-tagged aromatic bananas, naturally ripened without carbide.',
    },
    {
      farmer: lakshmi._id,
      cropName: 'Turmeric Finger (Salem)',
      category: 'Spices',
      quantity: 120,
      unit: 'kg',
      pricePerUnit: 165,
      harvestDate: new Date('2026-11-20'),
      location: 'Mysuru, Karnataka',
      isOrganic: true,
      description: 'High-curcumin dried turmeric fingers ready for milling or bulk trade.',
    },
    {
      farmer: ramesh._id,
      cropName: 'Desi Toor Dal',
      category: 'Pulses',
      quantity: 90,
      unit: 'kg',
      pricePerUnit: 142,
      harvestDate: new Date('2026-12-01'),
      location: 'Nashik, Maharashtra',
      isOrganic: false,
      description: 'Unpolished pigeon pea lentils from rain-fed farms.',
    },
  ]);

  await Order.create({
    buyer: anita._id,
    farmer: ramesh._id,
    produce: produceItems[0]._id,
    cropNameSnapshot: produceItems[0].cropName,
    unitSnapshot: produceItems[0].unit,
    quantity: 20,
    pricePerUnit: produceItems[0].pricePerUnit,
    totalPrice: 20 * produceItems[0].pricePerUnit,
    deliveryAddress: '14 Market Yard Road, Pune, Maharashtra',
    notes: 'Please pack in breathable mesh bags.',
    status: 'Confirmed',
  });

  console.log('Seeded 3 users, 5 produce listings, and 1 sample order.');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
