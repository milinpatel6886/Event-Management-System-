require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventpro';

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB connected');

    const User = require('../models/User');
    const Plan = require('../models/Plan');
    const Company = require('../models/Company');
    const Subscription = require('../models/Subscription');

    // Full clean slate
    await Promise.all([
      User.deleteMany({}),
      Plan.deleteMany({}),
      Company.deleteMany({}),
      Subscription.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    const [starter, pro] = await Plan.insertMany([
      {
        name: 'Starter', description: 'Perfect for small event companies',
        price: 19, maxEvents: 5, maxUsers: 3, storageLimit: 512, isPopular: false,
        features: ['Event Management','Lead CRM','Task Management','Client Management','Basic Reports'],
      },
      {
        name: 'Pro', description: 'For growing event businesses',
        price: 49, maxEvents: 50, maxUsers: 10, storageLimit: 5120, isPopular: true,
        features: ['Everything in Starter','Vendor Management','Invoice PDF Export','Real-time Notifications','Advanced Reports'],
      },
      {
        name: 'Enterprise', description: 'Unlimited scale for large agencies',
        price: 99, maxEvents: -1, maxUsers: -1, storageLimit: -1, isPopular: false,
        features: ['Everything in Pro','Unlimited Events','Unlimited Users','Priority Support','Custom Integrations'],
      },
    ]);
    console.log('✅ Plans created');

    await User.create({ name: 'Super Admin', email: 'admin@eventpro.com', password: 'Admin@123', role: 'SUPER_ADMIN', isActive: true });
    console.log('✅ Super Admin: admin@eventpro.com / Admin@123');

    const demoCompany = await Company.create({
      name: 'Demo Events Co.', email: 'demo@eventspro.com', phone: '+1 555-0100',
      status: 'active', planId: pro._id,
      settings: { currency: 'USD', timezone: 'America/New_York', dateFormat: 'MM/DD/YYYY' },
    });

    await User.create({ name: 'Demo Owner', email: 'owner@demo.com', password: 'Demo@123', role: 'COMPANY_OWNER', companyId: demoCompany._id, isActive: true });
    await User.create({ name: 'Event Manager', email: 'manager@demo.com', password: 'Demo@123', role: 'EVENT_MANAGER', companyId: demoCompany._id, isActive: true });

    await Subscription.create({
      companyId: demoCompany._id, planId: pro._id, status: 'active',
      startDate: new Date(), endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), amount: 49,
    });
    console.log('✅ Demo Owner: owner@demo.com / Demo@123');
    console.log('✅ Demo Manager: manager@demo.com / Demo@123');
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  SUPER ADMIN  →  admin@eventpro.com  /  Admin@123');
    console.log('  DEMO OWNER   →  owner@demo.com      /  Demo@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};
seed();
