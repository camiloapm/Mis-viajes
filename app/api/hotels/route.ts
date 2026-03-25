import { NextRequest, NextResponse } from "next/server";
import { generateHotels } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const destination = searchParams.get("destination") || "";
  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const guests = parseInt(searchParams.get("guests") || "1");

  if (!destination) {
    return NextResponse.json(
      { error: "Destination is required" },
      { status: 400 }
    );
  }

  // Calculate nights
  let nights = 3;
  if (checkIn && checkOut) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    nights = Math.max(1, Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  }

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 600));

  const hotels = generateHotels(destination, nights);

  return NextResponse.json({
    hotels,
    searchId: `hotel-search-${Date.now()}`,
    destination,
    checkIn,
    checkOut,
    nights,
    guests,
    currency: "USD",
  });
}
