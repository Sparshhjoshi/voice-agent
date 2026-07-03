import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// POST /api/vapi/check-availability
// Called by Vapi as a tool when a guest asks about room availability
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log("==== INCOMING VAPI CALL ====");
    console.log(JSON.stringify(body, null, 2));
    console.log("============================");

    // Vapi sends tool calls in a specific format
    const message = body.message;
    let checkInDate: string, checkOutDate: string, guests: number;

    if (message?.type === "tool-calls") {
      const toolCall = message.toolCallList?.[0];
      const args = toolCall?.function?.arguments;
      checkInDate = args?.checkInDate;
      checkOutDate = args?.checkOutDate;
      guests = parseInt(args?.guests) || 1;
    } else {
      // Direct API call format
      checkInDate = body.checkInDate;
      checkOutDate = body.checkOutDate;
      guests = parseInt(body.guests) || 1;
    }

    if (!checkInDate || !checkOutDate) {
      const result = {
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result: "I need both check-in and check-out dates to check availability. Could you please provide those?",
          },
        ],
      };
      return NextResponse.json(result);
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
      const result = {
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result: "I'm sorry, I didn't understand the dates. Please provide them in YYYY-MM-DD format.",
          },
        ],
      };
      return NextResponse.json(result);
    }

    // Find all room categories with capacity >= guests
    const categories = await prisma.roomCategory.findMany({
      where: { capacity: { gte: guests } },
      include: {
        rooms: true,
        bookings: {
          where: {
            status: { in: ["CONFIRMED", "CHECKED_IN"] },
            OR: [
              {
                checkInDate: { lt: checkOut },
                checkOutDate: { gt: checkIn },
              },
            ],
          },
        },
      },
    });

    const availability = categories
      .map((cat) => {
        const totalRooms = cat.rooms.length;
        const bookedRooms = cat.bookings.length;
        const availableRooms = totalRooms - bookedRooms;

        return {
          categoryName: cat.name,
          categoryId: cat.id,
          description: cat.description,
          pricePerNight: cat.basePrice,
          capacity: cat.capacity,
          availableRooms,
          amenities: JSON.parse(cat.amenities),
        };
      })
      .filter((cat) => cat.availableRooms > 0);

    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );

    let responseText: string;
    if (availability.length === 0) {
      responseText = `I'm sorry, we don't have any rooms available for ${guests} guest(s) from ${checkInDate} to ${checkOutDate}. Would you like to try different dates?`;
    } else {
        const roomList = availability
        .map(
          (a) =>
            `${a.categoryName}: ₹${a.pricePerNight} per night (₹${a.pricePerNight * nights} total for ${nights} nights), ${a.availableRooms} room(s) available, fits up to ${a.capacity} guests. Amenities include: ${a.amenities.join(", ")}`
        )
        .join(". \n");

      responseText = `Great news! Here are the available rooms for ${guests} guest(s) from ${checkInDate} to ${checkOutDate} (${nights} night stay):\n\n${roomList}\n\nWould you like to book any of these rooms?`;
    }

    // Return in Vapi-compatible format
    const result = {
      results: [
        {
          toolCallId: message?.toolCallList?.[0]?.id || "direct",
          result: responseText,
        },
      ],
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Check availability error:", error);
    const result = {
      results: [
        {
          toolCallId: "error",
          result: "I apologize, but I'm having trouble checking availability right now. Please try again in a moment.",
        },
      ],
    };
    return NextResponse.json(result);
  }
}
