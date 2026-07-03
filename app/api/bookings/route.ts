import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { generateBookingRef } from "@/lib/utils";

// GET /api/bookings - List all bookings
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { guestName: { contains: search } },
        { guestPhone: { contains: search } },
        { bookingRef: { contains: search } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: { category: true, room: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Bookings list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

// POST /api/bookings - Create a booking
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      guestName,
      guestEmail,
      guestPhone,
      checkInDate,
      checkOutDate,
      categoryId,
      numberOfGuests,
      specialRequests,
      source,
    } = body;

    if (!guestName || !guestPhone || !checkInDate || !checkOutDate || !categoryId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Calculate total price
    const category = await prisma.roomCategory.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Room category not found" },
        { status: 404 }
      );
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalPrice = category.basePrice * nights;

    const booking = await prisma.booking.create({
      data: {
        bookingRef: generateBookingRef(),
        guestName,
        guestEmail: guestEmail || null,
        guestPhone,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        categoryId,
        numberOfGuests: numberOfGuests || 1,
        totalPrice,
        specialRequests: specialRequests || null,
        status: "CONFIRMED",
        source: source || "DASHBOARD",
      },
      include: { category: true },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Booking creation error:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
