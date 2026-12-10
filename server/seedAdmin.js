const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Subscription = require('./models/Subscription');
const Usage = require('./models/Usage');

const seedAdmin = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/careercopilot';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@careercopilot.com';
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (process.env.NODE_ENV === 'production' && (!adminPassword || adminPassword === 'adminpassword123')) {
      throw new Error('In production, you MUST provide a strong, unique ADMIN_PASSWORD environment variable.');
    }

    const effectivePassword = adminPassword || 'adminpassword123';

    let user = await User.findOne({ email: adminEmail });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(effectivePassword, salt);

    if (user) {
      user.name = 'Admin Copilot';
      user.passwordHash = passwordHash;
      user.plan = 'pro';
      user.careerLevel = 'senior';
      user.targetRole = 'Lead AI Architect';
      await user.save();
      console.log('Admin account updated successfully');
    } else {
      user = await User.create({
        name: 'Admin Copilot',
        email: adminEmail,
        passwordHash,
        careerLevel: 'senior',
        targetRole: 'Lead AI Architect',
        plan: 'pro',
        emailVerified: true
      });
      console.log('Admin account created successfully');
    }

    // Ensure Subscription
    await Subscription.findOneAndUpdate(
      { userId: user._id },
      { plan: 'pro', status: 'active', currentPeriodEnd: new Date('2030-01-01') },
      { upsert: true }
    );

    // Ensure Usage
    await Usage.findOneAndUpdate(
      { userId: user._id },
      { resumeOptimizations: 0, coverLetters: 0, jobAnalyses: 0 },
      { upsert: true }
    );

    console.log('Admin credentials ready:');
    console.log('Email:', adminEmail);
    console.log('Password:', adminPassword);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin account:', error.message);
    process.exit(1);
  }
};

seedAdmin();
