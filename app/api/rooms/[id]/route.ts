import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// PATCH /api/rooms/[id] - Update room
export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/rooms/[id]">
) {
  try {
    const { id } = await ctx.params;
    const body = await request.json();

    const room = await prisma.room.update({
      where: { id },
      data: body,
      include: { category: true },
    });

    return NextResponse.json(room);
  } catch (error) {
    console.error("Room update error:", error);
    return NextResponse.json(
      { error: "Failed to update room" },
      { status: 500 }
    );
  }
}

// DELETE /api/rooms/[id] - Delete room
export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/rooms/[id]">
) {
  try {
    const { id } = await ctx.params;
    await prisma.room.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Room delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete room" },
      { status: 500 }
    );
  }
}
