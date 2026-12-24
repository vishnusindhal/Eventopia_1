const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Event = require('./models/Event');
const User = require('./models/User');
const cacheService = require('./services/cacheService');

dotenv.config({ path: path.join(__dirname, '.env') });
if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.join(__dirname, '.env.local'), override: true });
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eventopia';
const DAY_MS = 24 * 60 * 60 * 1000;

const daysFromNow = (days, hour = 10) => {
  const date = new Date(Date.now() + days * DAY_MS);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
};

const demoEvents = [
  {
    title: 'Demo: Sustainable Campus Hackathon',
    description: 'DEMO LISTING - Sample event data for preview only; this is not an official event announcement. Teams will prototype tools for energy efficiency, recycling, and campus mobility.',
    type: 'Hackathon',
    college: 'IIT Bombay',
    institutionType: 'IIT',
    date: daysFromNow(30, 9),
    endDate: daysFromNow(31, 17),
    registrationDeadline: daysFromNow(23, 23),
    venue: 'Innovation Lab, IIT Bombay',
    organizer: 'Eventopia Demo Team',
    contact: 'demo@example.com',
    capacity: 120,
    status: 'approved',
    highlights: ['Sample listing for dashboard preview', 'Team-based project tracks', 'No real registration is available']
  },
  {
    title: 'Demo: Full-Stack Web Development Workshop',
    description: 'DEMO LISTING - Sample event data for preview only; this is not an official event announcement. A guided workshop covering accessible frontend patterns, REST APIs, and deployment fundamentals.',
    type: 'Workshop',
    college: 'NIT Trichy',
    institutionType: 'NIT',
    date: daysFromNow(42, 10),
    endDate: daysFromNow(42, 16),
    registrationDeadline: daysFromNow(35, 23),
    venue: 'Computer Science Seminar Hall, NIT Trichy',
    organizer: 'Eventopia Demo Team',
    contact: 'demo@example.com',
    capacity: 80,
    status: 'approved',
    highlights: ['Sample listing for dashboard preview', 'Hands-on coding exercises', 'No real registration is available']
  },
  {
    title: 'Demo: Robotics Innovation Showcase',
    description: 'DEMO LISTING - Sample event data for preview only; this is not an official event announcement. Students demonstrate robotics projects and discuss sensing, control systems, and responsible automation.',
    type: 'Technical',
    college: 'IIIT Hyderabad',
    institutionType: 'IIIT',
    date: daysFromNow(55, 11),
    endDate: daysFromNow(55, 18),
    registrationDeadline: daysFromNow(48, 23),
    venue: 'Main Auditorium, IIIT Hyderabad',
    organizer: 'Eventopia Demo Team',
    contact: 'demo@example.com',
    capacity: 150,
    status: 'approved',
    highlights: ['Sample listing for dashboard preview', 'Student project demonstrations', 'No real registration is available']
  },
  {
    title: 'Demo: Inter-College Coding Contest',
    description: 'DEMO LISTING - Sample event data for preview only; this is not an official event announcement. A practice programming contest featuring algorithmic challenges for beginner and intermediate teams.',
    type: 'Coding Contest',
    college: 'IIIT Surat',
    institutionType: 'IIIT',
    date: daysFromNow(68, 9),
    endDate: daysFromNow(68, 14),
    registrationDeadline: daysFromNow(61, 23),
    venue: 'Online - Demo Event',
    organizer: 'Eventopia Demo Team',
    contact: 'demo@example.com',
    capacity: 200,
    status: 'approved',
    highlights: ['Sample listing for dashboard preview', 'Beginner and intermediate tracks', 'No real registration is available']
  },
  {
    title: 'Demo: Open Source Contribution Clinic',
    description: 'DEMO LISTING - Sample event data for preview only; this is not an official event announcement. Participants learn how to find beginner-friendly issues, prepare pull requests, and collaborate with maintainers.',
    type: 'Seminar',
    college: 'IIT Delhi',
    institutionType: 'IIT',
    date: daysFromNow(38, 10),
    endDate: daysFromNow(38, 15),
    registrationDeadline: daysFromNow(31, 23),
    venue: 'Lecture Hall 2, IIT Delhi',
    organizer: 'Eventopia Demo Team',
    contact: 'demo@example.com',
    capacity: 90,
    status: 'pending',
    highlights: ['Sample pending submission for admin review', 'Contributor workflow walkthrough', 'No real registration is available']
  },
  {
    title: 'Demo: Student Research Poster Day',
    description: 'DEMO LISTING - Sample event data for preview only; this is not an official event announcement. A sample research showcase spanning computing, engineering, and applied sciences.',
    type: 'Research Program',
    college: 'NIT Warangal',
    institutionType: 'NIT',
    date: daysFromNow(82, 9),
    endDate: daysFromNow(82, 17),
    registrationDeadline: daysFromNow(75, 23),
    venue: 'Academic Block, NIT Warangal',
    organizer: 'Eventopia Demo Team',
    contact: 'demo@example.com',
    capacity: 100,
    status: 'pending',
    highlights: ['Sample pending submission for admin review', 'Poster presentation sessions', 'No real registration is available']
  }
];

const seedDemoEvents = async () => {
  let connectedHere = false;
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(MONGODB_URI);
    connectedHere = true;
  }

  try {
    const creator = await User.findOne({ role: 'admin' }).select('_id')
      || await User.findOne().select('_id');
    if (!creator) {
      throw new Error('Cannot seed demo events because no user exists to own them.');
    }

    const existingTitles = await Event.distinct('title', {
      title: { $in: demoEvents.map(event => event.title) }
    });
    const existingTitleSet = new Set(existingTitles);
    const missingEvents = demoEvents
      .filter(event => !existingTitleSet.has(event.title))
      .map(event => ({ ...event, createdBy: creator._id }));

    if (missingEvents.length === 0) {
      console.log('[Demo Seed] All demo events already exist; nothing was changed.');
      return 0;
    }

    const insertedEvents = await Event.insertMany(missingEvents);
    await Promise.all(insertedEvents.map(event => cacheService.invalidateEventData(
      event._id,
      event.college,
      event.institutionType,
      event.createdBy.toString()
    )));
    console.log(`[Demo Seed] Added ${insertedEvents.length} demo event(s) without changing existing data.`);
    return insertedEvents.length;
  } finally {
    if (connectedHere) {
      await mongoose.disconnect();
    }
  }
};

if (require.main === module) {
  seedDemoEvents().catch(error => {
    console.error('[Demo Seed] Failed to add demo events:', error);
    process.exitCode = 1;
  });
}

module.exports = { seedDemoEvents };
