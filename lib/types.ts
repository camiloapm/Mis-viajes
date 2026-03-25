export interface Flight {
  id: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  origin: string;
  originCode: string;
  destination: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  stopCities?: string[];
  price: number;
  currency: string;
  cabin: "economy" | "premium_economy" | "business" | "first";
  seatsLeft: number;
  priceChange?: number; // positive = increased, negative = decreased
  isPromotion?: boolean;
  promotionLabel?: string;
  logoUrl?: string;
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  stars: number;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  currency: string;
  images: string[];
  amenities: string[];
  description: string;
  distanceToCenter: string;
  isPromotion?: boolean;
  originalPrice?: number;
  promotionLabel?: string;
  breakfastIncluded: boolean;
  freeCancellation: boolean;
  category: "budget" | "mid-range" | "luxury";
}

export interface Destination {
  id: string;
  city: string;
  country: string;
  code: string;
  description: string;
  bestMonths: string[];
  avgTemperature: string;
  currency: string;
  language: string;
  highlights: string[];
  imageUrl: string;
  avgFlightPrice: number;
  avgHotelPrice: number;
  safetyRating: number;
  popularFor: string[];
}

export interface ItineraryDay {
  day: number;
  date: string;
  title: string;
  morning: ItineraryActivity[];
  afternoon: ItineraryActivity[];
  evening: ItineraryActivity[];
  tips: string[];
  estimatedCost: number;
}

export interface ItineraryActivity {
  time: string;
  activity: string;
  location: string;
  duration: string;
  cost: number;
  type: "sightseeing" | "food" | "transport" | "accommodation" | "entertainment" | "shopping" | "nature";
  tips?: string;
  bookingRequired?: boolean;
}

export interface Itinerary {
  id: string;
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  travelers: number;
  days: ItineraryDay[];
  totalEstimatedCost: number;
  currency: string;
  summary: string;
  generalTips: string[];
  emergencyContacts: {
    police: string;
    ambulance: string;
    embassy?: string;
  };
  generatedAt: string;
}

export interface PriceAlert {
  id: string;
  type: "flight" | "hotel" | "package";
  destination: string;
  originCity?: string;
  targetPrice: number;
  currentPrice: number;
  currency: string;
  dateRange: {
    start: string;
    end: string;
  };
  active: boolean;
  createdAt: string;
  lastChecked: string;
}

export interface TravelNotification {
  id: string;
  type: "price_drop" | "promotion" | "deal" | "reminder" | "info";
  title: string;
  message: string;
  price?: number;
  originalPrice?: number;
  currency?: string;
  destination?: string;
  link?: string;
  read: boolean;
  createdAt: string;
  expiresAt?: string;
  icon: string;
}

export interface SearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  travelers: number;
  tripType: "one-way" | "round-trip";
  cabin: string;
}

export interface TripPlan {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  travelers: number;
  selectedFlight?: Flight;
  selectedHotel?: Hotel;
  itinerary?: Itinerary;
  status: "planning" | "booked" | "completed";
  createdAt: string;
}
