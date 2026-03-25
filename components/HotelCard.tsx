"use client";

import { Star, MapPin, Wifi, Coffee, Zap, CheckCircle, XCircle } from "lucide-react";
import { Hotel } from "@/lib/types";

interface HotelCardProps {
  hotel: Hotel;
  nights: number;
  onSelect?: (hotel: Hotel) => void;
  selected?: boolean;
}

function StarRating({ stars }: { stars: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${i < stars ? "star-filled fill-amber-400" : "star-empty fill-gray-200"}`}
          strokeWidth={0}
        />
      ))}
    </div>
  );
}

export default function HotelCard({ hotel, nights, onSelect, selected }: HotelCardProps) {
  const totalPrice = hotel.pricePerNight * nights;
  const categoryColors = {
    budget: "badge-green",
    "mid-range": "badge-blue",
    luxury: "badge-orange",
  };
  const categoryLabels = {
    budget: "Económico",
    "mid-range": "Intermedio",
    luxury: "Lujo",
  };

  return (
    <div
      onClick={() => onSelect?.(hotel)}
      className={`hotel-card ${
        selected ? "ring-2 ring-blue-500" : ""
      } ${onSelect ? "cursor-pointer" : ""}`}
    >
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-blue-400 to-sky-600 overflow-hidden">
        {hotel.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hotel.images[0]}
            alt={hotel.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white text-4xl">🏨</div>
        )}

        {/* Badges overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hotel.isPromotion && (
            <span className="badge badge-red shadow-md">
              <Zap className="w-3 h-3" /> {hotel.promotionLabel}
            </span>
          )}
          <span className={`badge ${categoryColors[hotel.category]} shadow-md`}>
            {categoryLabels[hotel.category]}
          </span>
        </div>

        {/* Rating badge */}
        <div className="absolute top-3 right-3 bg-white rounded-xl px-2 py-1 shadow-md">
          <span className="font-bold text-sm text-gray-900">{hotel.rating}</span>
          <span className="text-xs text-gray-500">/10</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Name and stars */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-gray-900 text-base leading-tight">{hotel.name}</h3>
          <StarRating stars={hotel.stars} />
        </div>

        {/* Location */}
        <div className="flex items-center gap-1 text-gray-500 text-xs mb-3">
          <MapPin className="w-3.5 h-3.5" />
          <span>{hotel.distanceToCenter}</span>
          <span className="text-gray-300">•</span>
          <span>{hotel.reviewCount.toLocaleString()} reseñas</span>
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {hotel.amenities.slice(0, 4).map((amenity) => (
            <span key={amenity} className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 px-2 py-0.5 rounded-lg">
              {amenity === "WiFi" && <Wifi className="w-3 h-3" />}
              {amenity.includes("Desayuno") && <Coffee className="w-3 h-3" />}
              {amenity}
            </span>
          ))}
          {hotel.amenities.length > 4 && (
            <span className="text-xs text-gray-400 px-2 py-0.5">
              +{hotel.amenities.length - 4} más
            </span>
          )}
        </div>

        {/* Policies */}
        <div className="flex items-center gap-3 mb-3 text-xs">
          <div className={`flex items-center gap-1 ${hotel.freeCancellation ? "text-green-600" : "text-gray-400"}`}>
            {hotel.freeCancellation ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            {hotel.freeCancellation ? "Cancelación gratis" : "No reembolsable"}
          </div>
          {hotel.breakfastIncluded && (
            <div className="flex items-center gap-1 text-green-600">
              <CheckCircle className="w-3.5 h-3.5" />
              Desayuno incluido
            </div>
          )}
        </div>

        {/* Price */}
        <div className="flex items-end justify-between border-t border-gray-100 pt-3">
          <div>
            {hotel.originalPrice && (
              <p className="text-xs text-gray-400 line-through">${hotel.originalPrice}/noche</p>
            )}
            <p className="text-2xl font-bold text-blue-700">${hotel.pricePerNight}</p>
            <p className="text-xs text-gray-400">por noche</p>
            <p className="text-sm font-semibold text-gray-600 mt-0.5">
              Total {nights} noche{nights !== 1 ? "s" : ""}: ${totalPrice.toLocaleString()}
            </p>
          </div>
          {onSelect && (
            <button className={`text-sm font-semibold px-4 py-2 rounded-xl transition-colors ${
              selected
                ? "bg-blue-600 text-white"
                : "bg-blue-50 text-blue-700 hover:bg-blue-100"
            }`}>
              {selected ? "✓ Elegido" : "Elegir"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
