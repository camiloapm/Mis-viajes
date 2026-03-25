import { NextRequest, NextResponse } from "next/server";
import { generateFlights } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = searchParams.get("origin") || "";
  const destination = searchParams.get("destination") || "";
  const date = searchParams.get("date") || new Date().toISOString().split("T")[0];
  const travelers = parseInt(searchParams.get("travelers") || "1");

  if (!origin || !destination) {
    return NextResponse.json(
      { error: "Origin and destination are required" },
      { status: 400 }
    );
  }

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  const flights = generateFlights(origin, destination, date);

  // Adjust price for number of travelers
  const adjustedFlights = flights.map((f) => ({
    ...f,
    totalPrice: f.price * travelers,
  }));

  return NextResponse.json({
    flights: adjustedFlights,
    searchId: `search-${Date.now()}`,
    origin,
    destination,
    date,
    travelers,
    currency: "USD",
  });
}
