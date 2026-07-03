import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// POST /api/vapi/hotel-info
// Called by Vapi as a tool when a guest asks about hotel information
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = body.message;

    let query: string;
    if (message?.type === "tool-calls") {
      const toolCall = message.toolCallList?.[0];
      query = toolCall?.function?.arguments?.query || "general";
    } else {
      query = body.query || "general";
    }

    const settings = await prisma.hotelSettings.findFirst();
    if (!settings) {
      const result = {
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result: "I apologize, but I'm unable to retrieve hotel information right now. Please try again later.",
          },
        ],
      };
      return NextResponse.json(result);
    }

    // Get room categories for pricing info
    const categories = await prisma.roomCategory.findMany({
      orderBy: { basePrice: "asc" },
    });

    const pricingInfo = categories.length
      ? "Room Pricing:\n" +
        categories
          .map(
            (c) =>
              `${c.name}: ₹${c.basePrice} per night (fits up to ${c.capacity} guests) - ${c.description}`
          )
          .join("\n")
      : "";

    const hotelInfo = `Here is our hotel information:

🏨 **${settings.hotelName}**
📍 Address: ${settings.hotelAddress}
📞 Phone: ${settings.hotelPhone}
📧 Email: ${settings.hotelEmail}

⏰ Check-in Time: ${settings.checkInTime} (${settings.checkInTime === "15:00" ? "3:00 PM" : settings.checkInTime})
⏰ Check-out Time: ${settings.checkOutTime} (${settings.checkOutTime === "11:00" ? "11:00 AM" : settings.checkOutTime})

💰 Room Rates:
${pricingInfo}

📋 Cancellation Policy: ${settings.cancellationPolicy}

💵 Tax Rate: ${settings.taxRate}% (applied to all room charges)

Is there anything specific you'd like to know more about?`;

    const result = {
      results: [
        {
          toolCallId: message?.toolCallList?.[0]?.id || "direct",
          result: hotelInfo,
        },
      ],
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Hotel info error:", error);
    const result = {
      results: [
        {
          toolCallId: "error",
          result: "I apologize, but I'm having trouble retrieving hotel information. Please try again.",
        },
      ],
    };
    return NextResponse.json(result);
  }
}
