import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/categories - List all categories
export async function GET() {
  try {
    const categories = await prisma.roomCategory.findMany({
      include: {
        _count: { select: { rooms: true, bookings: true } },
      },
      orderBy: { basePrice: "asc" },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Categories list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, basePrice, capacity, amenities } = body;

    if (!name || !description || !basePrice || !capacity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const category = await prisma.roomCategory.create({
      data: {
        name,
        description,
        basePrice: parseFloat(basePrice),
        capacity: parseInt(capacity),
        amenities: JSON.stringify(amenities || []),
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Category creation error:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
