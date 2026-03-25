import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { destination, country, startDate, endDate, travelers, budget, interests, hotel, flight } = body;

    if (!destination || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Destination, startDate, and endDate are required" },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.max(1, Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));

    const prompt = `Eres un experto agente de viajes. Crea un itinerario de viaje detallado y personalizado en formato JSON para:

**Destino:** ${destination}, ${country || ""}
**Fechas:** ${startDate} al ${endDate} (${days} días)
**Viajeros:** ${travelers} persona(s)
**Presupuesto total:** $${budget || "flexible"} USD por persona
**Intereses:** ${interests?.join(", ") || "turismo general, gastronomía, cultura"}
${hotel ? `**Alojamiento:** ${hotel.name} (${hotel.stars} estrellas, $${hotel.pricePerNight}/noche)` : ""}
${flight ? `**Vuelo:** ${flight.airline} ${flight.flightNumber} - Salida ${flight.departureTime}` : ""}

Responde ÚNICAMENTE con el siguiente JSON (sin markdown, sin texto adicional):

{
  "summary": "resumen del viaje en 2-3 oraciones",
  "generalTips": ["consejo 1", "consejo 2", "consejo 3", "consejo 4", "consejo 5"],
  "emergencyContacts": {
    "police": "número de policía local",
    "ambulance": "número de emergencias",
    "embassy": "embajada colombiana si aplica"
  },
  "totalEstimatedCost": número_total_en_USD,
  "currency": "USD",
  "days": [
    {
      "day": 1,
      "date": "${startDate}",
      "title": "Título del día",
      "morning": [
        {
          "time": "08:00",
          "activity": "nombre de la actividad",
          "location": "lugar específico",
          "duration": "2 horas",
          "cost": 0,
          "type": "sightseeing",
          "tips": "consejo práctico",
          "bookingRequired": false
        }
      ],
      "afternoon": [...],
      "evening": [...],
      "tips": ["consejo del día"],
      "estimatedCost": número_en_USD
    }
  ]
}

Incluye actividades para ${days} días completos. Sé específico con nombres de lugares, horarios realistas, costos en USD y consejos prácticos útiles. Varía los tipos: sightseeing, food, transport, entertainment, nature, shopping. Asegúrate de que el itinerario sea lógico geográficamente.`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === "text" ? message.content[0].text : "";

    // Parse JSON from response
    let itineraryData;
    try {
      // Clean potential markdown code blocks
      const cleaned = responseText
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      itineraryData = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse itinerary response", raw: responseText },
        { status: 500 }
      );
    }

    const itinerary = {
      id: `itinerary-${Date.now()}`,
      destination,
      country: country || "",
      startDate,
      endDate,
      travelers,
      generatedAt: new Date().toISOString(),
      ...itineraryData,
    };

    return NextResponse.json(itinerary);
  } catch (error) {
    console.error("Itinerary generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate itinerary. Please check ANTHROPIC_API_KEY." },
      { status: 500 }
    );
  }
}
