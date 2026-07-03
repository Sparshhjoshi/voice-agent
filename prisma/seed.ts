import "dotenv/config";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "hotel_ai_assistant",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.roomCategory.deleteMany();
  await prisma.hotelSettings.deleteMany();

  // Create Hotel Settings
  await prisma.hotelSettings.create({
    data: {
      hotelName: "Laxmi Imperial",
      hotelAddress: "Lake Pichola Road, Udaipur, Rajasthan 313001, India",
      hotelPhone: "+91-9876543210",
      hotelEmail: "info@laxmiimperial.in",
      checkInTime: "15:00",
      checkOutTime: "11:00",
      cancellationPolicy:
        "Free cancellation up to 24 hours before check-in. After that, the first night will be charged.",
      welcomeMessage:
        "Welcome to Laxmi Imperial! I am your AI assistant. I can help you check room availability, make reservations, and answer questions about our hotel. How can I assist you today?",
      currency: "INR",
      taxRate: 18.0,
    },
  });

  // Create Room Categories
  const standard = await prisma.roomCategory.create({
    data: {
      name: "Standard Room",
      description:
        "Comfortable room with all the essentials. Features a queen bed, work desk, and city view.",
      basePrice: 4500.0,
      capacity: 2,
      amenities: JSON.stringify([
        "Queen Bed",
        "Wi-Fi",
        "TV",
        "Air Conditioning",
        "Coffee Maker",
        "Work Desk",
      ]),
    },
  });

  const deluxe = await prisma.roomCategory.create({
    data: {
      name: "Deluxe Room",
      description:
        "Spacious room with premium amenities. Features a king bed, mini-bar, and partial lake view.",
      basePrice: 7500.0,
      capacity: 2,
      amenities: JSON.stringify([
        "King Bed",
        "Wi-Fi",
        "Smart TV",
        "Air Conditioning",
        "Mini Bar",
        "Coffee Maker",
        "Bathrobe",
        "Lake View",
      ]),
    },
  });

  const suite = await prisma.roomCategory.create({
    data: {
      name: "Executive Suite",
      description:
        "Luxurious suite with separate living area. Features a king bed, jacuzzi, and panoramic view of Lake Pichola.",
      basePrice: 15000.0,
      capacity: 4,
      amenities: JSON.stringify([
        "King Bed",
        "Living Area",
        "Wi-Fi",
        "Smart TV",
        "Air Conditioning",
        "Mini Bar",
        "Jacuzzi",
        "Coffee Maker",
        "Bathrobe & Slippers",
        "Panoramic Lake View",
        "Butler Service",
      ]),
    },
  });

  const family = await prisma.roomCategory.create({
    data: {
      name: "Family Room",
      description:
        "Perfect for families. Features two queen beds, extra space, and a connecting door option.",
      basePrice: 10000.0,
      capacity: 4,
      amenities: JSON.stringify([
        "Two Queen Beds",
        "Wi-Fi",
        "Smart TV",
        "Air Conditioning",
        "Mini Fridge",
        "Coffee Maker",
        "Extra Space",
        "Connecting Door Available",
      ]),
    },
  });

  // Create Rooms
  const roomsData = [
    // Standard rooms (Floor 1-2)
    { roomNumber: "101", floor: 1, categoryId: standard.id },
    { roomNumber: "102", floor: 1, categoryId: standard.id },
    { roomNumber: "103", floor: 1, categoryId: standard.id },
    { roomNumber: "201", floor: 2, categoryId: standard.id },
    { roomNumber: "202", floor: 2, categoryId: standard.id },
    // Deluxe rooms (Floor 3-4)
    { roomNumber: "301", floor: 3, categoryId: deluxe.id },
    { roomNumber: "302", floor: 3, categoryId: deluxe.id },
    { roomNumber: "401", floor: 4, categoryId: deluxe.id },
    { roomNumber: "402", floor: 4, categoryId: deluxe.id },
    // Executive Suites (Floor 5)
    { roomNumber: "501", floor: 5, categoryId: suite.id },
    { roomNumber: "502", floor: 5, categoryId: suite.id },
    // Family rooms (Floor 2-3)
    { roomNumber: "203", floor: 2, categoryId: family.id },
    { roomNumber: "303", floor: 3, categoryId: family.id },
    { roomNumber: "304", floor: 3, categoryId: family.id },
  ];

  for (const room of roomsData) {
    await prisma.room.create({ data: room });
  }

  // Create sample bookings
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekEnd = new Date(nextWeek);
  nextWeekEnd.setDate(nextWeekEnd.getDate() + 3);

  await prisma.booking.createMany({
    data: [
      {
        bookingRef: "BK-2026-001",
        guestName: "John Smith",
        guestEmail: "john.smith@email.com",
        guestPhone: "+1-555-0201",
        checkInDate: today,
        checkOutDate: dayAfter,
        categoryId: deluxe.id,
        numberOfGuests: 2,
        totalPrice: 440.0,
        status: "CHECKED_IN",
        source: "DASHBOARD",
      },
      {
        bookingRef: "BK-2026-002",
        guestName: "Sarah Johnson",
        guestEmail: "sarah.j@email.com",
        guestPhone: "+1-555-0202",
        checkInDate: tomorrow,
        checkOutDate: dayAfter,
        categoryId: standard.id,
        numberOfGuests: 1,
        totalPrice: 120.0,
        status: "CONFIRMED",
        source: "VAPI",
      },
      {
        bookingRef: "BK-2026-003",
        guestName: "Mike Williams",
        guestEmail: "mike.w@email.com",
        guestPhone: "+1-555-0203",
        checkInDate: nextWeek,
        checkOutDate: nextWeekEnd,
        categoryId: suite.id,
        numberOfGuests: 3,
        totalPrice: 1350.0,
        status: "CONFIRMED",
        source: "DASHBOARD",
      },
      {
        bookingRef: "BK-2026-004",
        guestName: "Emily Davis",
        guestPhone: "+1-555-0204",
        checkInDate: today,
        checkOutDate: tomorrow,
        categoryId: family.id,
        numberOfGuests: 4,
        totalPrice: 280.0,
        status: "PENDING",
        source: "VAPI",
      },
    ],
  });

  console.log("✅ Database seeded successfully!");
  console.log("   - 1 Hotel Settings");
  console.log("   - 4 Room Categories");
  console.log("   - 14 Rooms");
  console.log("   - 4 Sample Bookings");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
