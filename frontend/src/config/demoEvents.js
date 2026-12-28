const daysFromNow = (days, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

export const demoEvents = [
  {
    _id: 'demo-sustainable-campus-hackathon',
    isDemo: true,
    title: 'Demo: Sustainable Campus Hackathon',
    description: 'Sample event for preview only, not an official event announcement. Teams will prototype tools for energy efficiency, recycling, and campus mobility.',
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
    registrationCount: 0,
    registeredUsers: [],
    highlights: ['Team-based project tracks', 'Mentor-led sessions', 'Demo listing; registration is unavailable'],
    schedule: [{ time: '09:00 AM', activity: 'Opening and team formation' }, { time: '05:00 PM', activity: 'Project showcase' }]
  },
  {
    _id: 'demo-full-stack-workshop',
    isDemo: true,
    title: 'Demo: Full-Stack Web Development Workshop',
    description: 'Sample event for preview only, not an official event announcement. A guided workshop covering accessible frontend patterns, REST APIs, and deployment fundamentals.',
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
    registrationCount: 0,
    registeredUsers: [],
    highlights: ['Hands-on coding exercises', 'API design basics', 'Demo listing; registration is unavailable'],
    schedule: [{ time: '10:00 AM', activity: 'Frontend and accessibility' }, { time: '01:00 PM', activity: 'REST API workshop' }]
  },
  {
    _id: 'demo-robotics-innovation-showcase',
    isDemo: true,
    title: 'Demo: Robotics Innovation Showcase',
    description: 'Sample event for preview only, not an official event announcement. Students demonstrate robotics projects and discuss sensing, control systems, and responsible automation.',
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
    registrationCount: 0,
    registeredUsers: [],
    highlights: ['Student project demonstrations', 'Robotics discussion panels', 'Demo listing; registration is unavailable'],
    schedule: [{ time: '11:00 AM', activity: 'Project demonstrations' }, { time: '03:00 PM', activity: 'Robotics panel discussion' }]
  },
  {
    _id: 'demo-inter-college-coding-contest',
    isDemo: true,
    title: 'Demo: Inter-College Coding Contest',
    description: 'Sample event for preview only, not an official event announcement. A practice programming contest featuring algorithmic challenges for beginner and intermediate teams.',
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
    registrationCount: 0,
    registeredUsers: [],
    highlights: ['Beginner and intermediate tracks', 'Timed algorithmic challenges', 'Demo listing; registration is unavailable'],
    schedule: [{ time: '09:00 AM', activity: 'Contest begins' }, { time: '01:00 PM', activity: 'Results and wrap-up' }]
  }
];

export const getDemoEventById = (id) => demoEvents.find(event => event._id === id);
