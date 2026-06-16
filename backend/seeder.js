import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Ticket from './models/Ticket.js';

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ Connection error:', err);
    process.exit(1);
  });

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'John Doe',
    email: 'john@demo.com',
    password: 'john123',
    role: 'user',
  },
  {
    name: 'Jane Smith',
    email: 'jane@demo.com',
    password: 'jane123',
    role: 'user',
  },
  {
    name: 'Bob Johnson',
    email: 'bob@demo.com',
    password: 'bob123',
    role: 'user',
  },
];

const generateTickets = (users) => {
  const tickets = [];
  const priorities = ['Low', 'Medium', 'High'];
  const statuses = ['Open', 'In Progress', 'Resolved'];
  const titles = [
    'Cannot access my account',
    'Billing issue – incorrect charge',
    'Feature request: dark mode',
    'Bug: login page crashes on mobile',
    'Need help with API integration',
    'Reset password not working',
    'Slow response time on dashboard',
    'Request for data export',
    'Update user profile details',
    'Security concern about 2FA',
  ];

  users.forEach((user, index) => {
    // Each user gets 2-4 tickets
    const numTickets = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numTickets; i++) {
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const priority = priorities[Math.floor(Math.random() * priorities.length)];
      const title = titles[(index + i) % titles.length] + ` (${i+1})`;
      tickets.push({
        title,
        description: `This is a detailed description for ticket: ${title}. It includes all necessary info.`,
        priority,
        status,
        userId: user._id, // will be set after user creation
        userEmail: user.email,
        responses: Array.from({ length: Math.floor(Math.random() * 3) }, (_, j) => ({
          message: `Response ${j+1}: We are looking into this.`,
          userName: j % 2 === 0 ? 'Support Team' : user.name,
          isAdmin: j % 2 === 0,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * (j + 1)),
        })),
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * (i + 1)),
      });
    }
  });
  return tickets;
};

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Ticket.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Hash passwords and create users
    const createdUsers = [];
    for (const userData of users) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = await User.create({
        ...userData,
        password: hashedPassword,
      });
      createdUsers.push(user);
    }
    console.log(`👤 Created ${createdUsers.length} users`);

    // Generate tickets with user IDs
    const ticketsData = generateTickets(createdUsers);
    // Map to include actual userId from created users
    const ticketsWithUserIds = ticketsData.map((ticket, idx) => {
      const user = createdUsers[idx % createdUsers.length];
      return { ...ticket, userId: user._id, userEmail: user.email };
    });

    await Ticket.insertMany(ticketsWithUserIds);
    console.log(`🎫 Created ${ticketsWithUserIds.length} tickets`);

    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();