import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// PATCH /api/bookings/[id] - Update booking status
export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/bookings/[id]">
) {
  try {
    const { id } = await ctx.params;
    const body = await request.json();
    const { status, roomId } = body;

    const booking = await prisma.booking.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(roomId && { roomId }),
      },
      include: { category: true, room: true },
    });

    // If checking in, mark the room as occupied
    if (status === "CHECKED_IN" && roomId) {
      await prisma.room.update({
        where: { id: roomId },
        data: { status: "OCCUPIED" },
      });
    }

    // If checking out, mark the room as available
    if (status === "CHECKED_OUT" && booking.roomId) {
      await prisma.room.update({
        where: { id: booking.roomId },
        data: { status: "AVAILABLE" },
      });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Booking update error:", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}

// DELETE /api/bookings/[id] - Delete a booking
export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/bookings/[id]">
) {
  try {
    const { id } = await ctx.params;
    await prisma.booking.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Booking delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete booking" },
      { status: 500 }
    );
  }
}
