import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { generateBookingRef } from "@/lib/utils";

// POST /api/vapi/book-room
// Called by Vapi as a tool when a guest wants to book a room
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("==== INCOMING VAPI CALL ====");
    console.log(JSON.stringify(body, null, 2));
    console.log("============================");

    const message = body.message;
    let guestName: string,
      guestPhone: string,
      checkInDate: string,
      checkOutDate: string,
      roomCategory: string,
      numberOfGuests: number,
      specialRequests: string;

    if (message?.type === "tool-calls") {
      const toolCall = message.toolCallList?.[0];
      const args = toolCall?.function?.arguments;
      guestName = args?.guestName;
      guestPhone = args?.guestPhone;
      checkInDate = args?.checkInDate;
      checkOutDate = args?.checkOutDate;
      roomCategory = args?.roomCategory;
      numberOfGuests = parseInt(args?.numberOfGuests) || 1;
      specialRequests = args?.specialRequests || "";
    } else {
      guestName = body.guestName;
      guestPhone = body.guestPhone;
      checkInDate = body.checkInDate;
      checkOutDate = body.checkOutDate;
      roomCategory = body.roomCategory;
      numberOfGuests = parseInt(body.numberOfGuests) || 1;
      specialRequests = body.specialRequests || "";
    }

    if (!guestName || !guestPhone || !checkInDate || !checkOutDate || !roomCategory) {
      const result = {
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result:
              "I need your full name, phone number, check-in date, check-out date, and preferred room type to make a booking. Could you please provide the missing information?",
          },
        ],
      };
      return NextResponse.json(result);
    }

    // Find the category by name (since Vapi will pass the name)
    const category = await prisma.roomCategory.findFirst({
      where: {
        name: { contains: roomCategory },
      },
    });

    if (!category) {
      const result = {
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result: `I couldn't find a room category matching "${roomCategory}". Our available categories are: Standard Room, Deluxe Room, Executive Suite, and Family Room. Which one would you prefer?`,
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
            result: "I'm sorry, I couldn't understand the dates. Please provide them in YYYY-MM-DD format.",
          },
        ],
      };
      return NextResponse.json(result);
    }

    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalPrice = category.basePrice * nights;

    // Verify availability
    const overlappingBookings = await prisma.booking.count({
      where: {
        categoryId: category.id,
        status: { in: ["CONFIRMED", "CHECKED_IN"] },
        checkInDate: { lt: checkOut },
        checkOutDate: { gt: checkIn },
      },
    });

    const totalRooms = await prisma.room.count({
      where: { categoryId: category.id },
    });

    if (overlappingBookings >= totalRooms) {
      const result = {
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result: `I'm sorry, but all ${category.name}s are fully booked for those dates. Would you like me to check availability for a different room type or different dates?`,
          },
        ],
      };
      return NextResponse.json(result);
    }

    // Create the booking
    const bookingRef = generateBookingRef();
    await prisma.booking.create({
      data: {
        bookingRef,
        guestName,
        guestPhone,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        categoryId: category.id,
        numberOfGuests,
        totalPrice,
        specialRequests: specialRequests || null,
        status: "CONFIRMED",
        source: "VAPI",
      },
    });

    const result = {
      results: [
        {
          toolCallId: message?.toolCallList?.[0]?.id || "direct",
          result: `Wonderful! Your booking has been confirmed! Here are your details:\n\n- Booking Reference: ${bookingRef}\n- Guest Name: ${guestName}\n- Room Type: ${category.name}\n- Check-in: ${checkInDate} at 3:00 PM\n- Check-out: ${checkOutDate} at 11:00 AM\n- Duration: ${nights} night(s)\n- Total Cost: ₹${totalPrice.toFixed(2)}\n\nPlease save your booking reference number ${bookingRef}. Is there anything else I can help you with?`,
        },
      ],
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Book room error:", error);
    const result = {
      results: [
        {
          toolCallId: "error",
          result: "I apologize, but I encountered an issue while processing your booking. Please try again or call our front desk for assistance.",
        },
      ],
    };
    return NextResponse.json(result);
  }
}
