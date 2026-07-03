import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/rooms - List all rooms
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const categoryId = searchParams.get("categoryId");

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") where.status = status;
    if (categoryId) where.categoryId = categoryId;

    const rooms = await prisma.room.findMany({
      where,
      include: { category: true },
      orderBy: { roomNumber: "asc" },
    });

    return NextResponse.json(rooms);
  } catch (error) {
    console.error("Rooms list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch rooms" },
      { status: 500 }
    );
  }
}

// POST /api/rooms - Create a room
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomNumber, floor, categoryId } = body;

    if (!roomNumber || !categoryId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const room = await prisma.room.create({
      data: {
        roomNumber,
        floor: floor || 1,
        categoryId,
      },
      include: { category: true },
    });

    return NextResponse.json(room, { status: 201 });
  } catch (error) {
    console.error("Room creation error:", error);
    return NextResponse.json(
      { error: "Failed to create room" },
      { status: 500 }
    );
  }
}
