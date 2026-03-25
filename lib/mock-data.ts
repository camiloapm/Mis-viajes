import { Flight, Hotel, Destination, TravelNotification } from "./types";

export const POPULAR_AIRPORTS = [
  { code: "BOG", city: "Bogotá", country: "Colombia" },
  { code: "MDE", city: "Medellín", country: "Colombia" },
  { code: "CTG", city: "Cartagena", country: "Colombia" },
  { code: "CLO", city: "Cali", country: "Colombia" },
  { code: "MIA", city: "Miami", country: "Estados Unidos" },
  { code: "JFK", city: "Nueva York", country: "Estados Unidos" },
  { code: "MAD", city: "Madrid", country: "España" },
  { code: "BCN", city: "Barcelona", country: "España" },
  { code: "CUN", city: "Cancún", country: "México" },
  { code: "GRU", city: "São Paulo", country: "Brasil" },
  { code: "EZE", city: "Buenos Aires", country: "Argentina" },
  { code: "LIM", city: "Lima", country: "Perú" },
  { code: "SCL", city: "Santiago", country: "Chile" },
  { code: "CDG", city: "París", country: "Francia" },
  { code: "LHR", city: "Londres", country: "Reino Unido" },
  { code: "FCO", city: "Roma", country: "Italia" },
  { code: "AMS", city: "Ámsterdam", country: "Países Bajos" },
  { code: "DXB", city: "Dubái", country: "Emiratos Árabes" },
  { code: "BKK", city: "Bangkok", country: "Tailandia" },
  { code: "NRT", city: "Tokio", country: "Japón" },
];

export function generateFlights(
  origin: string,
  destination: string,
  date: string,
  count: number = 8
): Flight[] {
  const airlines = [
    { name: "Avianca", code: "AV" },
    { name: "LATAM Airlines", code: "LA" },
    { name: "Copa Airlines", code: "CM" },
    { name: "American Airlines", code: "AA" },
    { name: "Iberia", code: "IB" },
    { name: "Air France", code: "AF" },
    { name: "United Airlines", code: "UA" },
    { name: "Wingo", code: "P5" },
    { name: "JetBlue", code: "B6" },
    { name: "Spirit Airlines", code: "NK" },
  ];

  const basePrice = Math.floor(Math.random() * 400) + 150;
  const flights: Flight[] = [];

  for (let i = 0; i < count; i++) {
    const airline = airlines[Math.floor(Math.random() * airlines.length)];
    const stops = Math.random() < 0.4 ? 0 : Math.random() < 0.7 ? 1 : 2;
    const departureHour = Math.floor(Math.random() * 18) + 5;
    const durationHours = stops === 0 ? Math.floor(Math.random() * 6) + 2 : Math.floor(Math.random() * 8) + 5;
    const arrivalHour = (departureHour + durationHours) % 24;
    const priceMultiplier = stops === 0 ? 1.2 : stops === 1 ? 1 : 0.8;
    const price = Math.floor(basePrice * priceMultiplier * (0.8 + Math.random() * 0.5));
    const isPromotion = Math.random() < 0.25;

    flights.push({
      id: `flight-${i}-${Date.now()}`,
      airline: airline.name,
      airlineCode: airline.code,
      flightNumber: `${airline.code}${Math.floor(Math.random() * 9000) + 1000}`,
      origin: origin.split(" (")[0],
      originCode: origin.includes("(") ? origin.split("(")[1].replace(")", "") : origin.toUpperCase().slice(0, 3),
      destination: destination.split(" (")[0],
      destinationCode: destination.includes("(") ? destination.split("(")[1].replace(")", "") : destination.toUpperCase().slice(0, 3),
      departureTime: `${String(departureHour).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      arrivalTime: `${String(arrivalHour).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      duration: `${durationHours}h ${Math.floor(Math.random() * 60)}min`,
      stops,
      stopCities: stops > 0 ? ["Bogotá", "Panamá", "Lima", "Miami"].slice(0, stops) : undefined,
      price,
      currency: "USD",
      cabin: "economy",
      seatsLeft: Math.floor(Math.random() * 8) + 1,
      priceChange: Math.random() < 0.5 ? Math.floor(Math.random() * 40) - 20 : undefined,
      isPromotion,
      promotionLabel: isPromotion ? ["¡Oferta Flash! 24h", "Precio especial", "¡Últimas plazas!", "Black Friday"][Math.floor(Math.random() * 4)] : undefined,
    });
  }

  return flights.sort((a, b) => a.price - b.price);
}

export function generateHotels(destination: string, nights: number = 3): Hotel[] {
  const destName = destination.split(" (")[0];

  const hotelData = [
    {
      name: `Grand Hotel ${destName}`,
      stars: 5,
      basePrice: 280,
      category: "luxury" as const,
      amenities: ["WiFi", "Piscina", "Spa", "Gimnasio", "Restaurante", "Bar", "Concierge", "Room Service"],
    },
    {
      name: `${destName} Marriott`,
      stars: 5,
      basePrice: 320,
      category: "luxury" as const,
      amenities: ["WiFi", "Piscina", "Spa", "Gimnasio", "Restaurante", "Bar", "Estacionamiento"],
    },
    {
      name: `Hilton ${destName}`,
      stars: 4,
      basePrice: 180,
      category: "luxury" as const,
      amenities: ["WiFi", "Piscina", "Gimnasio", "Restaurante", "Bar", "Business Center"],
    },
    {
      name: `Hotel Boutique ${destName}`,
      stars: 4,
      basePrice: 145,
      category: "mid-range" as const,
      amenities: ["WiFi", "Desayuno", "Terraza", "Bar", "Recepción 24h"],
    },
    {
      name: `${destName} Suites`,
      stars: 4,
      basePrice: 160,
      category: "mid-range" as const,
      amenities: ["WiFi", "Cocina equipada", "Sala de estar", "Lavandería", "Estacionamiento"],
    },
    {
      name: `Holiday Inn ${destName}`,
      stars: 3,
      basePrice: 95,
      category: "mid-range" as const,
      amenities: ["WiFi", "Piscina", "Restaurante", "Estacionamiento", "Recepción 24h"],
    },
    {
      name: `Comfort Inn ${destName}`,
      stars: 3,
      basePrice: 75,
      category: "budget" as const,
      amenities: ["WiFi", "Desayuno incluido", "Estacionamiento"],
    },
    {
      name: `Hostal Central ${destName}`,
      stars: 2,
      basePrice: 45,
      category: "budget" as const,
      amenities: ["WiFi", "Cocina compartida", "Lockers"],
    },
    {
      name: `${destName} Economy`,
      stars: 2,
      basePrice: 55,
      category: "budget" as const,
      amenities: ["WiFi", "Recepción 24h", "Estacionamiento"],
    },
    {
      name: `Airbnb Premium ${destName}`,
      stars: 4,
      basePrice: 120,
      category: "mid-range" as const,
      amenities: ["WiFi", "Cocina completa", "Lavadora", "Terraza privada"],
    },
  ];

  const imageThemes = [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800",
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
    "https://images.unsplash.com/photo-1562790351-d273a961e0e9?w=800",
  ];

  return hotelData.map((h, i) => {
    const isPromotion = Math.random() < 0.3;
    const price = Math.floor(h.basePrice * (0.85 + Math.random() * 0.3));
    const originalPrice = isPromotion ? Math.floor(price * 1.25) : undefined;
    const rating = parseFloat((h.stars - 0.5 + Math.random()).toFixed(1));
    const clampedRating = Math.min(Math.max(rating, 6.0), 10.0);

    return {
      id: `hotel-${i}-${Date.now()}`,
      name: h.name,
      city: destName,
      country: "Internacional",
      address: `Calle Principal ${Math.floor(Math.random() * 200) + 1}, Centro`,
      stars: h.stars,
      rating: parseFloat(clampedRating.toFixed(1)),
      reviewCount: Math.floor(Math.random() * 2000) + 200,
      pricePerNight: price,
      currency: "USD",
      images: [imageThemes[i % imageThemes.length]],
      amenities: h.amenities,
      description: `Disfruta de una experiencia única en ${destName}. Ubicación privilegiada con excelentes servicios y atención personalizada.`,
      distanceToCenter: `${(Math.random() * 3 + 0.2).toFixed(1)} km del centro`,
      isPromotion,
      originalPrice,
      promotionLabel: isPromotion
        ? ["¡Descuento 20%!", "Oferta especial", "Precio reducido", "¡Última habitación!"][Math.floor(Math.random() * 4)]
        : undefined,
      breakfastIncluded: h.amenities.some((a) => a.toLowerCase().includes("desayuno")),
      freeCancellation: Math.random() > 0.3,
      category: h.category,
    };
  });
}

export const POPULAR_DESTINATIONS: Destination[] = [
  {
    id: "1",
    city: "París",
    country: "Francia",
    code: "CDG",
    description: "La ciudad del amor y la luz, hogar de la Torre Eiffel y el Louvre.",
    bestMonths: ["Abril", "Mayo", "Junio", "Septiembre", "Octubre"],
    avgTemperature: "12°C - 25°C",
    currency: "Euro (€)",
    language: "Francés",
    highlights: ["Torre Eiffel", "Museo del Louvre", "Notre-Dame", "Montmartre", "Champs-Élysées"],
    imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600",
    avgFlightPrice: 680,
    avgHotelPrice: 150,
    safetyRating: 8.2,
    popularFor: ["Romance", "Arte", "Gastronomía", "Moda", "Historia"],
  },
  {
    id: "2",
    city: "Cancún",
    country: "México",
    code: "CUN",
    description: "Paraíso caribeño con playas de arena blanca y aguas turquesas cristalinas.",
    bestMonths: ["Diciembre", "Enero", "Febrero", "Marzo", "Abril"],
    avgTemperature: "24°C - 32°C",
    currency: "Peso Mexicano (MXN)",
    language: "Español",
    highlights: ["Playa Delfines", "Zona Arqueológica Tulum", "Isla Mujeres", "Xcaret", "Chichén Itzá"],
    imageUrl: "https://images.unsplash.com/photo-1510097467424-192d713fd8b2?w=600",
    avgFlightPrice: 380,
    avgHotelPrice: 120,
    safetyRating: 7.5,
    popularFor: ["Playa", "Fiestas", "Snorkel", "Arqueología", "Gastronomía"],
  },
  {
    id: "3",
    city: "Tokio",
    country: "Japón",
    code: "NRT",
    description: "Metrópolis futurista que mezcla tradición milenaria y tecnología de vanguardia.",
    bestMonths: ["Marzo", "Abril", "Mayo", "Octubre", "Noviembre"],
    avgTemperature: "5°C - 28°C",
    currency: "Yen (¥)",
    language: "Japonés",
    highlights: ["Templo Senso-ji", "Monte Fuji", "Shibuya Crossing", "Akihabara", "Shinjuku"],
    imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600",
    avgFlightPrice: 950,
    avgHotelPrice: 130,
    safetyRating: 9.5,
    popularFor: ["Cultura", "Gastronomía", "Tecnología", "Naturaleza", "Anime"],
  },
  {
    id: "4",
    city: "Barcelona",
    country: "España",
    code: "BCN",
    description: "Ciudad vibrante con arquitectura modernista única y vida nocturna incomparable.",
    bestMonths: ["Mayo", "Junio", "Julio", "Agosto", "Septiembre"],
    avgTemperature: "15°C - 30°C",
    currency: "Euro (€)",
    language: "Español/Catalán",
    highlights: ["Sagrada Familia", "Park Güell", "Las Ramblas", "Barrio Gótico", "Playa Barceloneta"],
    imageUrl: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600",
    avgFlightPrice: 620,
    avgHotelPrice: 110,
    safetyRating: 8.0,
    popularFor: ["Arquitectura", "Playa", "Gastronomía", "Fútbol", "Vida nocturna"],
  },
  {
    id: "5",
    city: "Miami",
    country: "Estados Unidos",
    code: "MIA",
    description: "La ciudad del sol con playas icónicas, arte vibrante y cultura latina.",
    bestMonths: ["Noviembre", "Diciembre", "Enero", "Febrero", "Marzo"],
    avgTemperature: "20°C - 32°C",
    currency: "Dólar (USD)",
    language: "Inglés/Español",
    highlights: ["South Beach", "Art Deco District", "Wynwood Arts", "Brickell", "Everglades"],
    imageUrl: "https://images.unsplash.com/photo-1533106418989-88406c7cc8ca?w=600",
    avgFlightPrice: 320,
    avgHotelPrice: 140,
    safetyRating: 7.8,
    popularFor: ["Playa", "Compras", "Nightlife", "Arte", "Gastronomía"],
  },
  {
    id: "6",
    city: "Dubái",
    country: "Emiratos Árabes Unidos",
    code: "DXB",
    description: "Ciudad del futuro en el desierto: lujo, innovación y experiencias únicas.",
    bestMonths: ["Noviembre", "Diciembre", "Enero", "Febrero", "Marzo"],
    avgTemperature: "18°C - 28°C",
    currency: "Dirham (AED)",
    language: "Árabe/Inglés",
    highlights: ["Burj Khalifa", "Palm Jumeirah", "Dubai Mall", "Desert Safari", "Gold Souk"],
    imageUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600",
    avgFlightPrice: 850,
    avgHotelPrice: 200,
    safetyRating: 9.2,
    popularFor: ["Lujo", "Compras", "Arquitectura", "Desierto", "Negocios"],
  },
];

export const SAMPLE_NOTIFICATIONS: TravelNotification[] = [
  {
    id: "1",
    type: "price_drop",
    title: "¡Precio bajó a Miami!",
    message: "El vuelo BOG → MIA bajó de $420 a $289. ¡Ahorra $131!",
    price: 289,
    originalPrice: 420,
    currency: "USD",
    destination: "Miami, Florida",
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    icon: "✈️",
  },
  {
    id: "2",
    type: "promotion",
    title: "¡Oferta Hotel Cancún!",
    message: "Grand Resort Cancún con 35% descuento. Desde $89/noche incluye desayuno.",
    price: 89,
    originalPrice: 137,
    currency: "USD",
    destination: "Cancún, México",
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
    icon: "🏨",
  },
  {
    id: "3",
    type: "deal",
    title: "Paquete todo incluido Madrid",
    message: "Vuelo + Hotel 5 noches en Madrid desde $1,290 por persona. ¡Temporada baja!",
    price: 1290,
    currency: "USD",
    destination: "Madrid, España",
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 72).toISOString(),
    icon: "🎉",
  },
];
