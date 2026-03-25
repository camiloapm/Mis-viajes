"use client";

import { Clock, Users, ArrowRight, Zap, TrendingDown, TrendingUp } from "lucide-react";
import { Flight } from "@/lib/types";

interface FlightCardProps {
  flight: Flight & { totalPrice?: number };
  travelers: number;
  onSelect?: (flight: Flight) => void;
  selected?: boolean;
}

export default function FlightCard({ flight, travelers, onSelect, selected }: FlightCardProps) {
  const total = flight.totalPrice || flight.price * travelers;

  return (
    <div
      onClick={() => onSelect?.(flight)}
      className={`flight-card ${
        selected
          ? "ring-2 ring-blue-500 border-blue-200 bg-blue-50"
          : ""
      } ${onSelect ? "cursor-pointer" : ""}`}
    >
      {/* Promotion Badge */}
      {flight.isPromotion && (
        <div className="mb-3">
          <span className="badge badge-red">
            <Zap className="w-3 h-3" /> {flight.promotionLabel}
          </span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Airline */}
        <div className="flex items-center gap-3 min-w-[140px]">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-sky-100 rounded-xl flex items-center justify-center font-bold text-blue-700 text-sm">
            {flight.airlineCode}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{flight.airline}</p>
            <p className="text-gray-400 text-xs">{flight.flightNumber}</p>
          </div>
        </div>

        {/* Route */}
        <div className="flex items-center gap-3 flex-1 justify-center">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{flight.departureTime}</p>
            <p className="text-sm font-semibold text-gray-500">{flight.originCode}</p>
          </div>

          <div className="flex flex-col items-center gap-1 flex-1 max-w-[140px]">
            <div className="flex items-center gap-1 text-gray-400 text-xs">
              <Clock className="w-3 h-3" />
              <span>{flight.duration}</span>
            </div>
            <div className="relative w-full flex items-center">
              <div className="h-px bg-gray-200 flex-1" />
              <ArrowRight className="w-4 h-4 text-blue-500 mx-1 flex-shrink-0" />
              <div className="h-px bg-gray-200 flex-1" />
            </div>
            <span className={`text-xs font-medium ${
              flight.stops === 0
                ? "text-green-600"
                : flight.stops === 1
                ? "text-orange-500"
                : "text-red-500"
            }`}>
              {flight.stops === 0
                ? "Directo"
                : flight.stops === 1
                ? `1 escala`
                : `${flight.stops} escalas`}
            </span>
          </div>

          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{flight.arrivalTime}</p>
            <p className="text-sm font-semibold text-gray-500">{flight.destinationCode}</p>
          </div>
        </div>

        {/* Price */}
        <div className="text-right min-w-[130px]">
          {flight.priceChange !== undefined && (
            <div className={`flex items-center justify-end gap-1 text-xs mb-1 ${
              flight.priceChange < 0 ? "text-green-600" : "text-red-500"
            }`}>
              {flight.priceChange < 0 ? (
                <TrendingDown className="w-3 h-3" />
              ) : (
                <TrendingUp className="w-3 h-3" />
              )}
              {flight.priceChange < 0 ? "-" : "+"}${Math.abs(flight.priceChange)}
            </div>
          )}
          <p className="text-2xl font-bold text-blue-700">
            ${flight.price.toLocaleString()}
          </p>
          <p className="text-xs text-gray-400">por persona</p>
          {travelers > 1 && (
            <div className="flex items-center justify-end gap-1 text-xs text-gray-500 mt-1">
              <Users className="w-3 h-3" />
              Total: ${total.toLocaleString()}
            </div>
          )}
          {flight.seatsLeft <= 4 && (
            <p className="text-xs text-red-500 font-semibold mt-1">
              ¡Solo {flight.seatsLeft} asientos!
            </p>
          )}
        </div>
      </div>

      {/* Cabin info */}
      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
        <div className="flex gap-2">
          <span className="badge badge-blue">{flight.cabin === "economy" ? "Económica" : flight.cabin}</span>
          {flight.stops > 0 && flight.stopCities && (
            <span className="badge badge-orange text-xs">
              Escala: {flight.stopCities.join(", ")}
            </span>
          )}
        </div>
        {onSelect && (
          <button className={`text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors ${
            selected
              ? "bg-blue-600 text-white"
              : "bg-blue-50 text-blue-700 hover:bg-blue-100"
          }`}>
            {selected ? "✓ Seleccionado" : "Seleccionar"}
          </button>
        )}
      </div>
    </div>
  );
}
