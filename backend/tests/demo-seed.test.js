const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
const { seedDemoEvents } = require('../seedDemoEvents');

const mongoUri = process.env.MONGO_TEST_URI;

test('demo event seeding preserves existing data and is idempotent', { skip: !mongoUri }, async t => {
  await mongoose.connect(mongoUri, {
    dbName: `eventopia_demo_seed_${process.pid}_${Date.now()}`
  });
  t.after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  const admin = await User.create({
    name: 'Demo Seed Test Admin',
    email: `demo-seed-${Date.now()}@example.com`,
    password: 'demo-seed-password',
    college: 'Test College',
    role: 'admin'
  });
  await Event.create({
    title: 'Existing event must remain',
    description: 'Created before the demo seeder runs.',
    type: 'Technical',
    college: 'Test College',
    institutionType: 'Other',
    date: new Date(Date.now() + 86400000),
    venue: 'Test Venue',
    organizer: 'Test Organizer',
    contact: 'test@example.com',
    createdBy: admin._id
  });

  assert.equal(await seedDemoEvents(), 6);
  assert.equal(await seedDemoEvents(), 0);

  const events = await Event.find().lean();
  assert.equal(events.length, 7);
  assert.equal(events.filter(event => event.status === 'approved').length, 4);
  assert.equal(events.filter(event => event.status === 'pending').length, 2);
  assert.ok(events.some(event => event.title === 'Existing event must remain'));
});
