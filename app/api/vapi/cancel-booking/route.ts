import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// POST /api/vapi/cancel-booking
// Called by Vapi as a tool when a guest wants to cancel their reservation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("==== INCOMING VAPI CALL (CANCEL BOOKING) ====");
    console.log(JSON.stringify(body, null, 2));
    console.log("============================");

    const message = body.message;
    let bookingRef: string;

    if (message?.type === "tool-calls") {
      const toolCall = message.toolCallList?.[0];
      const args = toolCall?.function?.arguments;
      bookingRef = args?.bookingRef;
    } else {
      bookingRef = body.bookingRef;
    }

    if (!bookingRef) {
      return NextResponse.json({
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result: "I need your booking reference number to cancel the reservation. Could you please provide it?",
          },
        ],
      });
    }

    // Find the booking
    const booking = await prisma.booking.findUnique({
      where: { bookingRef },
      include: { category: true },
    });

    if (!booking) {
      return NextResponse.json({
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result: `I couldn't find any reservation with the booking reference ${bookingRef}. Could you please double-check the number?`,
          },
        ],
      });
    }

    if (booking.status === "CANCELLED") {
      return NextResponse.json({
        results: [
          {
            toolCallId: message?.toolCallList?.[0]?.id || "direct",
            result: `Your booking ${bookingRef} has already been cancelled.`,
          },
        ],
      });
    }

    // Update status to CANCELLED
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json({
      results: [
        {
          toolCallId: message?.toolCallList?.[0]?.id || "direct",
          result: `Your reservation for a ${booking.category.name} under the reference ${bookingRef} has been successfully cancelled. Is there anything else I can help you with today?`,
        },
      ],
    });
  } catch (error) {
    console.error("Cancel booking error:", error);
    return NextResponse.json({
      results: [
        {
          toolCallId: "error",
          result: "I apologize, but I encountered an issue while trying to cancel your booking. Please try again or contact the front desk.",
        },
      ],
    });
  }
}
