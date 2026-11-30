import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city");

    const where: any = {};
    if (city) {
      where.OR = [
        { id: city },
        { name: { equals: city, mode: "insensitive" } },
      ];
    }

    const cities = await prisma.city.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        societies: {
          orderBy: { name: "asc" },
          include: {
            items: {
              orderBy: { name: "asc" },
            },
          },
        },
      },
    });

    return NextResponse.json(cities);
  } catch (error: any) {
    console.error("Failed to fetch locations:", error);
    return NextResponse.json(
      { error: "Failed to fetch locations" },
      { status: 500 }
    );
  }
}
