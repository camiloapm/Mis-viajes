"use client";

import { useState } from "react";
import {
  Hotel, Search, Loader2, AlertCircle,
  SlidersHorizontal, Star, Users, Calendar
} from "lucide-react";
import Navbar from "@/components/Navbar";
import HotelCard from "@/components/HotelCard";
import { POPULAR_AIRPORTS } from "@/lib/mock-data";
import { Hotel as HotelType } from "@/lib/types";
import { savePriceAlert } from "@/lib/notifications";

export default function HotelesPage() {
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [checkOut, setCheckOut] = useState(
    new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [guests, setGuests] = useState(1);
  const [hotels, setHotels] = useState<HotelType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedHotel, setSelectedHotel] = useState<HotelType | null>(null);
  const [filterCategory, setFilterCategory] = useState<"all" | "budget" | "mid-range" | "luxury">("all");
  const [filterStars, setFilterStars] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<"price" | "rating" | "stars">("price");
  const [alertSet, setAlertSet] = useState(false);

  const nights = Math.max(
    1,
    Math.floor((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24))
  );

  const handleSearch = async () => {
    if (!destination) {
      setError("Por favor ingresa un destino");
      return;
    }
    setError("");
    setLoading(true);
    setHotels([]);
    try {
      const res = await fetch(
        `/api/hotels?destination=${encodeURIComponent(destination)}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setHotels(data.hotels);
    } catch (err) {
      setError("Error al buscar hoteles. Intenta de nuevo.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sortedHotels = [...hotels]
    .filter((h) => {
      if (filterCategory !== "all" && h.category !== filterCategory) return false;
      if (filterStars !== null && h.stars !== filterStars) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price") return a.pricePerNight - b.pricePerNight;
      if (sortBy === "rating") return b.rating - a.rating;
      return b.stars - a.stars;
    });

  const handleSetAlert = () => {
    if (!destination) return;
    savePriceAlert({
      type: "hotel",
      destination,
      targetPrice: hotels.length > 0 ? Math.floor(hotels[0].pricePerNight * 0.85) : 100,
      currentPrice: hotels.length > 0 ? hotels[0].pricePerNight : 150,
      currency: "USD",
      dateRange: { start: checkIn, end: checkOut },
      active: true,
    });
    setAlertSet(true);
    setTimeout(() => setAlertSet(false), 3000);
  };

  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Buscar hoteles</h1>
          <p className="text-gray-500">Los mejores alojamientos al mejor precio</p>
        </div>

        {/* Search Form */}
        <div className="card p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Destino</label>
              <div className="relative">
                <Hotel className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  list="airports"
                  type="text"
                  placeholder="Ciudad de destino"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Calendar className="inline w-4 h-4 mr-1" />Check-in
              </label>
              <input
                type="date"
                value={checkIn}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setCheckIn(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Calendar className="inline w-4 h-4 mr-1" />Check-out
              </label>
              <input
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Users className="inline w-4 h-4 mr-1" />Huéspedes
              </label>
              <select
                value={guests}
                onChange={(e) => setGuests(parseInt(e.target.value))}
                className="input-field"
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? "huésped" : "huéspedes"}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <div className="bg-blue-50 rounded-xl p-3 text-sm text-blue-700 w-full">
                <span className="font-semibold">{nights} noche{nights !== 1 ? "s" : ""}</span> · {guests} huésped{guests !== 1 ? "es" : ""}
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 rounded-xl p-3 mb-4 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <button onClick={handleSearch} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            {loading ? "Buscando hoteles..." : "Buscar hoteles"}
          </button>
        </div>

        <datalist id="airports">
          {POPULAR_AIRPORTS.map((a) => (
            <option key={a.code} value={`${a.city} (${a.code})`} />
          ))}
        </datalist>

        {/* Results */}
        {hotels.length > 0 && (
          <>
            <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
              <p className="font-semibold text-gray-900">
                {sortedHotels.length} hoteles en {destination}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                {/* Category filter */}
                <div className="flex gap-1">
                  {(["all", "budget", "mid-range", "luxury"] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        filterCategory === cat
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {cat === "all" ? "Todos" : cat === "budget" ? "Económico" : cat === "mid-range" ? "Intermedio" : "Lujo"}
                    </button>
                  ))}
                </div>

                {/* Stars filter */}
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-gray-400" />
                  <select
                    value={filterStars ?? "all"}
                    onChange={(e) => setFilterStars(e.target.value === "all" ? null : parseInt(e.target.value))}
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Todas las estrellas</option>
                    {[5, 4, 3, 2].map((s) => (
                      <option key={s} value={s}>{s} estrellas</option>
                    ))}
                  </select>
                </div>

                {/* Sort */}
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal className="w-4 h-4 text-gray-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as "price" | "rating" | "stars")}
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="price">Precio</option>
                    <option value="rating">Calificación</option>
                    <option value="stars">Estrellas</option>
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
                  {alertSet ? "✓ Alerta creada" : "🔔 Crear alerta"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {sortedHotels.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  nights={nights}
                  onSelect={setSelectedHotel}
                  selected={selectedHotel?.id === hotel.id}
                />
              ))}
            </div>

            {selectedHotel && (
              <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-blue-700 text-white rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4 z-40 animate-slide-in">
                <div>
                  <p className="font-bold">{selectedHotel.name}</p>
                  <p className="text-blue-200 text-sm">${selectedHotel.pricePerNight}/noche · Total: ${selectedHotel.pricePerNight * nights}</p>
                </div>
                <a
                  href={`/itinerario?destination=${encodeURIComponent(destination)}&startDate=${checkIn}&endDate=${checkOut}`}
                  className="bg-white text-blue-700 font-semibold px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors text-sm whitespace-nowrap"
                >
                  Crear itinerario →
                </a>
              </div>
            )}
          </>
        )}

        {!loading && hotels.length === 0 && !error && (
          <div className="text-center py-16 text-gray-400">
            <Hotel className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium text-gray-500">Busca tu alojamiento ideal</p>
            <p className="text-sm">Ingresa tu destino y fechas para ver disponibilidad</p>
          </div>
        )}
      </div>
    </>
  );
}
