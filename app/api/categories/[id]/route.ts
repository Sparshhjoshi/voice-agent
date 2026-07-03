import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// PATCH /api/categories/[id] - Update category
export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/categories/[id]">
) {
  try {
    const { id } = await ctx.params;
    const body = await request.json();

    const updateData: Record<string, unknown> = {};
    if (body.name) updateData.name = body.name;
    if (body.description) updateData.description = body.description;
    if (body.basePrice !== undefined) updateData.basePrice = parseFloat(body.basePrice);
    if (body.capacity !== undefined) updateData.capacity = parseInt(body.capacity);
    if (body.amenities) updateData.amenities = JSON.stringify(body.amenities);

    const category = await prisma.roomCategory.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error("Category update error:", error);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}
