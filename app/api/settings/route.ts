import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/settings - Get hotel settings
export async function GET() {
  try {
    let settings = await prisma.hotelSettings.findFirst();
    if (!settings) {
      settings = await prisma.hotelSettings.create({
        data: {
          hotelName: "Laxmi Imperial",
          hotelAddress: "Lake Pichola Road, Udaipur, Rajasthan 313001, India",
          hotelPhone: "+91-9876543210",
          hotelEmail: "info@laxmiimperial.in",
          checkInTime: "15:00",
          checkOutTime: "11:00",
          cancellationPolicy: "Free cancellation up to 24 hours before check-in.",
          welcomeMessage: "Welcome! How can I help you today?",
          currency: "USD",
          taxRate: 12.0,
        },
      });
    }
    return NextResponse.json(settings);
  } catch (error) {
    console.error("Settings fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// PATCH /api/settings - Update hotel settings
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const settings = await prisma.hotelSettings.findFirst();

    if (!settings) {
      return NextResponse.json(
        { error: "Settings not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.hotelSettings.update({
      where: { id: settings.id },
      data: body,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
