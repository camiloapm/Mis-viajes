"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Map, Sparkles, Loader2, AlertCircle,
  Calendar, Users, DollarSign, Heart, Download
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ItineraryView from "@/components/ItineraryView";
import { POPULAR_AIRPORTS } from "@/lib/mock-data";
import { Itinerary } from "@/lib/types";

const INTERESTS = [
  "Cultura e historia", "Gastronomía", "Naturaleza", "Aventura",
  "Playas", "Compras", "Vida nocturna", "Arte y museos",
  "Deportes", "Familia", "Romance", "Fotografía",
];

function ItinerarioContent() {
  const searchParams = useSearchParams();
  const [destination, setDestination] = useState(searchParams.get("destination") || "");
  const [country, setCountry] = useState("");
  const [startDate, setStartDate] = useState(
    searchParams.get("startDate") ||
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [endDate, setEndDate] = useState(
    searchParams.get("endDate") ||
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [travelers, setTravelers] = useState(
    parseInt(searchParams.get("travelers") || "1")
  );
  const [budget, setBudget] = useState("1500");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(["Cultura e historia", "Gastronomía"]);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const days = Math.max(
    1,
    Math.floor((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24))
  );

  const handleGenerate = async () => {
    if (!destination) {
      setError("Por favor ingresa un destino");
      return;
    }
    if (days < 1) {
      setError("La fecha de regreso debe ser posterior a la de salida");
      return;
    }
    if (selectedInterests.length === 0) {
      setError("Selecciona al menos un interés");
      return;
    }

    setError("");
    setLoading(true);
    setItinerary(null);

    try {
      const res = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          country,
          startDate,
          endDate,
          travelers,
          budget: parseInt(budget),
          interests: selectedInterests,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error generando itinerario");
      setItinerary(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      setError(
        message.includes("ANTHROPIC_API_KEY")
          ? "Configure ANTHROPIC_API_KEY en el archivo .env.local para usar el generador de itinerarios con IA."
          : `Error: ${message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!itinerary) return;
    const saved = JSON.parse(localStorage.getItem("mis-viajes-itineraries") || "[]");
    saved.push(itinerary);
    localStorage.setItem("mis-viajes-itineraries", JSON.stringify(saved));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleDownload = () => {
    if (!itinerary) return;
    const text = `ITINERARIO - ${itinerary.destination}\n${itinerary.startDate} al ${itinerary.endDate}\n\n${itinerary.summary}\n\n` +
      itinerary.days.map(d =>
        `DÍA ${d.day}: ${d.title}\n` +
        [...d.morning, ...d.afternoon, ...d.evening]
          .map(a => `  ${a.time} - ${a.activity} (${a.location}) - $${a.cost}`)
          .join("\n")
      ).join("\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `itinerario-${itinerary.destination.replace(/\s/g, "-").toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-purple-600" />
          Crear itinerario con IA
        </h1>
        <p className="text-gray-500">Claude AI crea tu plan de viaje personalizado día a día</p>
      </div>

      {/* Form */}
      {!itinerary && (
        <div className="card p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            {/* Destination */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Ciudad de destino</label>
              <div className="relative">
                <Map className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  list="airports"
                  type="text"
                  placeholder="Ej: París, Cancún, Tokio..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Country */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">País (opcional)</label>
              <input
                type="text"
                placeholder="Ej: Francia, México..."
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="input-field"
              />
            </div>

            {/* Dates */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Calendar className="inline w-4 h-4 mr-1" />Fecha de llegada
              </label>
              <input
                type="date"
                value={startDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Calendar className="inline w-4 h-4 mr-1" />Fecha de salida
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field"
              />
            </div>

            {/* Travelers */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Users className="inline w-4 h-4 mr-1" />Viajeros
              </label>
              <select
                value={travelers}
                onChange={(e) => setTravelers(parseInt(e.target.value))}
                className="input-field"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? "persona" : "personas"}</option>
                ))}
              </select>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <DollarSign className="inline w-4 h-4 mr-1" />Presupuesto por persona (USD)
              </label>
              <input
                type="number"
                placeholder="1500"
                value={budget}
                min="100"
                onChange={(e) => setBudget(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          {/* Duration summary */}
          <div className="bg-blue-50 rounded-xl p-3 mb-5 text-sm text-blue-700">
            📅 <span className="font-semibold">{days} día{days !== 1 ? "s" : ""}</span> en {destination || "tu destino"}
            {" · "}<span className="font-semibold">{travelers} viajero{travelers !== 1 ? "s" : ""}</span>
            {" · "}<span className="font-semibold">~${(parseInt(budget || "0") * travelers).toLocaleString()} USD</span> total
          </div>

          {/* Interests */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2.5">
              ¿Qué te interesa? <span className="text-gray-400 font-normal">(selecciona varios)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                    selectedInterests.includes(interest)
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 text-red-600 bg-red-50 rounded-xl p-3 mb-4 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generando tu itinerario con IA...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generar itinerario personalizado
              </>
            )}
          </button>

          {loading && (
            <p className="text-center text-sm text-gray-500 mt-3 animate-pulse">
              Claude AI está creando tu plan de viaje perfecto... Esto puede tomar unos segundos.
            </p>
          )}
        </div>
      )}

      <datalist id="airports">
        {POPULAR_AIRPORTS.map((a) => (
          <option key={a.code} value={a.city} />
        ))}
      </datalist>

      {/* Itinerary Result */}
      {itinerary && (
        <>
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-xl px-4 py-2">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">Itinerario generado por Claude AI</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  saved ? "bg-green-100 text-green-700" : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? "fill-green-600" : ""}`} />
                {saved ? "Guardado" : "Guardar"}
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all"
              >
                <Download className="w-4 h-4" />
                Descargar
              </button>
              <button
                onClick={() => { setItinerary(null); setError(""); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-all"
              >
                Nuevo itinerario
              </button>
            </div>
          </div>

          <ItineraryView itinerary={itinerary} />
        </>
      )}
    </div>
  );
}

export default function ItinerarioPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>}>
        <ItinerarioContent />
      </Suspense>
    </>
  );
}
