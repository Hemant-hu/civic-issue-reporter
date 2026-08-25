import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Issue from './models/Issue.js';

dotenv.config();

const initialUsers = [
  {
    username: "public_user",
    role: "public",
    email: "user@example.com",
    password: "password123",
  },
  {
    username: "admin_user",
    role: "admin",
    email: "hemantlad48@gmail.com",
    password: "Hemant@555",
  },
  {
    username: "jane_doe",
    role: "public",
    email: "jane@example.com",
    password: "password456",
  },
];

const initialIssues = [
  {
    title: "Large Pothole on Main Street",
    description:
      "A deep and dangerous pothole is located near the crosswalk at 123 Main St. It has already caused a flat tire.",
    category: "Roads",
    status: "Resolved",
    location: { lat: 18.5204, lng: 73.8567 },
    reportedAt: new Date("2025-09-07T10:00:00Z"),
    imageUrl:
      "https://images.unsplash.com/photo-1594168297979-9a6157147817?q=80&w=2070",
    userId: "1",
  },
  {
    title: "Broken Streetlight at Oak & Pine",
    description:
      "The streetlight on the corner of Oak Avenue and Pine Lane is completely out. It's very dark and feels unsafe at night.",
    category: "Streetlights",
    status: "Resolved",
    location: { lat: 18.5215, lng: 73.8589 },
    reportedAt: new Date("2025-09-06T22:30:00Z"),
    imageUrl:
      "https://images.unsplash.com/photo-1620510432854-52a5f7839353?q=80&w=2070",
    userId: "1",
  },
  {
    title: "Road Pothole",
    description:
      "Multiple potholes on the primary junction causing traffic slowdown.",
    category: "Roads",
    location: { lat: 21.093315, lng: 78.978809 },
    status: "Reported",
    reportedAt: new Date("2025-09-12T13:29:32.112Z"),
    imageUrl: "https://placehold.co/600x400/EEE/31343C?text=Road+Issue",
    userId: "1",
  },
  {
    title: "Faulty Streetlight",
    description: "Streetlight flickering continuously and goes dark at midnight.",
    category: "Streetlights",
    location: { lat: 21.093315, lng: 78.9788089 },
    status: "In Progress",
    reportedAt: new Date("2025-09-13T04:45:16.548Z"),
    imageUrl: "https://placehold.co/600x400/EEE/31343C?text=Streetlight+Issue",
    userId: "1",
  },
  {
    title: "Damaged Highway Road",
    description: "The highway bypass road has major asphalt damage.",
    category: "Roads",
    location: { lat: 18.524609, lng: 73.878624 },
    status: "Resolved",
    reportedAt: new Date("2025-09-16T16:49:04.367Z"),
    userId: "1",
    imageUrl: "https://picsum.photos/600/400?0.8998105167889728",
  },
];

const seedData = async () => {
  try {
    const mongoUri =
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/civic_issue_db";
    console.log(`Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected for seeding.");

    console.log("Clearing existing database collections...");
    await User.deleteMany({});
    await Issue.deleteMany({});

    console.log(`Importing ${initialUsers.length} users...`);
    for (const u of initialUsers) {
      await User.create(u);
    }
    console.log("✅ Users imported successfully.");

    console.log(`Importing ${initialIssues.length} issues...`);
    for (const item of initialIssues) {
      await Issue.create(item);
    }
    console.log("✅ Issues imported successfully.");

    console.log("\n🎉 Database seeding completed successfully!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during database seeding:", error);
    process.exit(1);
  }
};

seedData();
