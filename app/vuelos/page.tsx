"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plane, Search, SlidersHorizontal, ArrowUpDown,
  Loader2, AlertCircle, Users, Calendar
} from "lucide-react";
import Navbar from "@/components/Navbar";
import FlightCard from "@/components/FlightCard";
import { POPULAR_AIRPORTS } from "@/lib/mock-data";
import { Flight } from "@/lib/types";
import { savePriceAlert } from "@/lib/notifications";

function VuelosContent() {
  const searchParams = useSearchParams();
  const [origin, setOrigin] = useState("Bogotá (BOG)");
  const [destination, setDestination] = useState(searchParams.get("destination") || "");
  const [departureDate, setDepartureDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [travelers, setTravelers] = useState(1);
  const [tripType, setTripType] = useState<"one-way" | "round-trip">("round-trip");
  const [flights, setFlights] = useState<(Flight & { totalPrice?: number })[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState<"price" | "duration" | "stops">("price");
  const [filterStops, setFilterStops] = useState<number | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [alertSet, setAlertSet] = useState(false);

  const handleSearch = async () => {
    if (!origin || !destination) {
      setError("Por favor ingresa origen y destino");
      return;
    }
    setError("");
    setLoading(true);
    setFlights([]);
    try {
      const res = await fetch(
        `/api/flights?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&date=${departureDate}&travelers=${travelers}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFlights(data.flights);
    } catch (err) {
      setError("Error al buscar vuelos. Intenta de nuevo.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-search if destination is pre-filled
  useEffect(() => {
    if (destination) {
      handleSearch();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sortedFlights = [...flights]
    .filter((f) => filterStops === null || f.stops === filterStops)
    .sort((a, b) => {
      if (sortBy === "price") return a.price - b.price;
      if (sortBy === "stops") return a.stops - b.stops;
      return a.duration.localeCompare(b.duration);
    });

  const handleSetAlert = () => {
    if (!destination) return;
    savePriceAlert({
      type: "flight",
      destination,
      originCity: origin,
      targetPrice: flights.length > 0 ? Math.floor(flights[0].price * 0.9) : 300,
      currentPrice: flights.length > 0 ? flights[0].price : 400,
      currency: "USD",
      dateRange: { start: departureDate, end: returnDate },
      active: true,
    });
    setAlertSet(true);
    setTimeout(() => setAlertSet(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Buscar vuelos</h1>
        <p className="text-gray-500">Encuentra los mejores precios en cientos de aerolíneas</p>
      </div>

      {/* Search Form */}
      <div className="card p-6 mb-6">
        {/* Trip type */}
        <div className="flex gap-3 mb-5">
          {(["round-trip", "one-way"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setTripType(type)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                tripType === type
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {type === "round-trip" ? "Ida y vuelta" : "Solo ida"}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Origin */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Origen</label>
            <div className="relative">
              <Plane className="absolute left-3 top-3.5 w-4 h-4 text-gray-400 rotate-45" />
              <input
                list="airports"
                type="text"
                placeholder="Ciudad o aeropuerto"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Destination */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Destino</label>
            <div className="relative">
              <Plane className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
              <input
                list="airports"
                type="text"
                placeholder="Ciudad o aeropuerto"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Departure */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Calendar className="inline w-4 h-4 mr-1" />Fecha de salida
            </label>
            <input
              type="date"
              value={departureDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="input-field"
            />
          </div>

          {/* Return */}
          {tripType === "round-trip" ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Calendar className="inline w-4 h-4 mr-1" />Fecha de regreso
              </label>
              <input
                type="date"
                value={returnDate}
                min={departureDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="input-field"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Users className="inline w-4 h-4 mr-1" />Pasajeros
              </label>
              <select
                value={travelers}
                onChange={(e) => setTravelers(parseInt(e.target.value))}
                className="input-field"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? "pasajero" : "pasajeros"}</option>
                ))}
              </select>
            </div>
          )}

          {tripType === "round-trip" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Users className="inline w-4 h-4 mr-1" />Pasajeros
              </label>
              <select
                value={travelers}
                onChange={(e) => setTravelers(parseInt(e.target.value))}
                className="input-field"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? "pasajero" : "pasajeros"}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 rounded-xl p-3 mb-4 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <button onClick={handleSearch} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          {loading ? "Buscando vuelos..." : "Buscar vuelos"}
        </button>
      </div>

      {/* Airports datalist */}
      <datalist id="airports">
        {POPULAR_AIRPORTS.map((a) => (
          <option key={a.code} value={`${a.city} (${a.code})`} />
        ))}
      </datalist>

      {/* Results */}
      {flights.length > 0 && (
        <>
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div>
              <p className="font-semibold text-gray-900">
                {sortedFlights.length} vuelos encontrados
              </p>
              <p className="text-sm text-gray-500">
                {origin} → {destination}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Filter */}
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-gray-500" />
                <select
                  value={filterStops ?? "all"}
                  onChange={(e) => setFilterStops(e.target.value === "all" ? null : parseInt(e.target.value))}
                  className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todas las escalas</option>
                  <option value="0">Directo</option>
                  <option value="1">1 escala</option>
                  <option value="2">2 escalas</option>
                </select>
              </div>
              {/* Sort */}
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-4 h-4 text-gray-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "price" | "duration" | "stops")}
                  className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="price">Precio</option>
                  <option value="stops">Escalas</option>
                  <option value="duration">Duración</option>
                </select>
              </div>
              {/* Alert button */}
              <button
                onClick={handleSetAlert}
                className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-all ${
                  alertSet
                    ? "bg-green-100 text-green-700"
                    : "bg-orange-50 text-orange-700 hover:bg-orange-100"
                }`}
              >
                {alertSet ? "✓ Alerta creada" : "🔔 Crear alerta de precio"}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {sortedFlights.map((flight) => (
              <FlightCard
                key={flight.id}
                flight={flight}
                travelers={travelers}
                onSelect={setSelectedFlight}
                selected={selectedFlight?.id === flight.id}
              />
            ))}
          </div>

          {selectedFlight && (
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-blue-700 text-white rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4 z-40 animate-slide-in">
              <div>
                <p className="font-bold">{selectedFlight.airline} · {selectedFlight.flightNumber}</p>
                <p className="text-blue-200 text-sm">${selectedFlight.price} por persona</p>
              </div>
              <a
                href={`/itinerario?destination=${encodeURIComponent(destination)}&startDate=${departureDate}&endDate=${returnDate}&travelers=${travelers}`}
                className="bg-white text-blue-700 font-semibold px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors text-sm"
              >
                Crear itinerario →
              </a>
            </div>
          )}
        </>
      )}

      {!loading && flights.length === 0 && !error && (
        <div className="text-center py-16 text-gray-400">
          <Plane className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium text-gray-500">Busca tu vuelo ideal</p>
          <p className="text-sm">Ingresa tu destino y fechas para encontrar las mejores ofertas</p>
        </div>
      )}
    </div>
  );
}

export default function VuelosPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>}>
        <VuelosContent />
      </Suspense>
    </>
  );
}
