"use client";

import { useState } from "react";
import {
  Sun, Sunset, Moon, MapPin, Clock, DollarSign,
  ChevronDown, ChevronUp, Lightbulb, Phone, AlertCircle
} from "lucide-react";
import { Itinerary, ItineraryActivity } from "@/lib/types";

const activityIcons: Record<string, string> = {
  sightseeing: "🏛️",
  food: "🍽️",
  transport: "🚌",
  accommodation: "🏨",
  entertainment: "🎭",
  shopping: "🛍️",
  nature: "🌿",
};

function ActivityItem({ activity }: { activity: ItineraryActivity }) {
  return (
    <div className="flex gap-3 py-2">
      <div className="flex flex-col items-center gap-1 flex-shrink-0">
        <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center text-base">
          {activityIcons[activity.type] || "📍"}
        </div>
        <div className="w-0.5 bg-gray-100 flex-1 min-h-[8px]" />
      </div>
      <div className="flex-1 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-blue-600">{activity.time}</span>
              <span className="text-xs text-gray-400">• {activity.duration}</span>
              {activity.bookingRequired && (
                <span className="badge badge-orange text-xs">Reserva previa</span>
              )}
            </div>
            <p className="font-semibold text-gray-900 text-sm mt-0.5">{activity.activity}</p>
            <div className="flex items-center gap-1 text-gray-500 text-xs mt-0.5">
              <MapPin className="w-3 h-3" />
              <span>{activity.location}</span>
            </div>
            {activity.tips && (
              <p className="text-xs text-gray-500 mt-1 italic">💡 {activity.tips}</p>
            )}
          </div>
          {activity.cost > 0 && (
            <div className="text-right flex-shrink-0">
              <span className="text-sm font-semibold text-gray-700">${activity.cost}</span>
            </div>
          )}
          {activity.cost === 0 && (
            <span className="badge badge-green text-xs flex-shrink-0">Gratis</span>
          )}
        </div>
      </div>
    </div>
  );
}

function DayCard({ day }: { day: Itinerary["days"][0] }) {
  const [expanded, setExpanded] = useState(day.day === 1);

  return (
    <div className="card mb-4 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-sky-500 rounded-xl flex items-center justify-center text-white font-bold">
            {day.day}
          </div>
          <div className="text-left">
            <p className="font-bold text-gray-900">{day.title}</p>
            <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
              <span>{new Date(day.date + "T12:00:00").toLocaleDateString("es-CO", { weekday: "long", month: "long", day: "numeric" })}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                ~${day.estimatedCost}
              </span>
            </div>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-gray-100 animate-fade-in">
          {/* Morning */}
          {day.morning.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-3">
                <Sun className="w-4 h-4 text-amber-500" />
                <span className="font-semibold text-gray-700 text-sm">Mañana</span>
              </div>
              {day.morning.map((activity, i) => (
                <ActivityItem key={i} activity={activity} />
              ))}
            </div>
          )}

          {/* Afternoon */}
          {day.afternoon.length > 0 && (
            <div className="mt-2">
              <div className="flex items-center gap-2 mb-3">
                <Sunset className="w-4 h-4 text-orange-500" />
                <span className="font-semibold text-gray-700 text-sm">Tarde</span>
              </div>
              {day.afternoon.map((activity, i) => (
                <ActivityItem key={i} activity={activity} />
              ))}
            </div>
          )}

          {/* Evening */}
          {day.evening.length > 0 && (
            <div className="mt-2">
              <div className="flex items-center gap-2 mb-3">
                <Moon className="w-4 h-4 text-indigo-500" />
                <span className="font-semibold text-gray-700 text-sm">Noche</span>
              </div>
              {day.evening.map((activity, i) => (
                <ActivityItem key={i} activity={activity} />
              ))}
            </div>
          )}

          {/* Day tips */}
          {day.tips.length > 0 && (
            <div className="mt-4 bg-amber-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span className="font-semibold text-amber-800 text-sm">Consejos del día</span>
              </div>
              {day.tips.map((tip, i) => (
                <p key={i} className="text-sm text-amber-700 flex items-start gap-2 mt-1">
                  <span className="mt-0.5">•</span>
                  <span>{tip}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ItineraryView({ itinerary }: { itinerary: Itinerary }) {
  return (
    <div className="animate-fade-in">
      {/* Summary */}
      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {itinerary.destination}
              {itinerary.country && <span className="text-gray-400 font-normal">, {itinerary.country}</span>}
            </h2>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 flex-wrap">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {new Date(itinerary.startDate + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "short" })}
                {" → "}
                {new Date(itinerary.endDate + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })}
              </div>
              <div className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                Estimado total: <span className="font-bold text-gray-800">${itinerary.totalEstimatedCost.toLocaleString()} USD</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-blue-700">{itinerary.days.length}</p>
            <p className="text-sm text-gray-500">días</p>
          </div>
        </div>
        <p className="mt-4 text-gray-600 leading-relaxed">{itinerary.summary}</p>
      </div>

      {/* General Tips */}
      {itinerary.generalTips?.length > 0 && (
        <div className="card p-5 mb-6 bg-blue-50 border-blue-100">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-blue-800">Consejos generales</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {itinerary.generalTips.map((tip, i) => (
              <p key={i} className="text-sm text-blue-700 flex items-start gap-2">
                <span className="text-blue-400 mt-0.5">✓</span>
                <span>{tip}</span>
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Emergency Contacts */}
      {itinerary.emergencyContacts && (
        <div className="card p-5 mb-6 bg-red-50 border-red-100">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <h3 className="font-bold text-red-800">Números de emergencia</h3>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-red-500" />
              <span className="text-sm text-red-700">
                <span className="font-semibold">Policía:</span> {itinerary.emergencyContacts.police}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-red-500" />
              <span className="text-sm text-red-700">
                <span className="font-semibold">Ambulancia:</span> {itinerary.emergencyContacts.ambulance}
              </span>
            </div>
            {itinerary.emergencyContacts.embassy && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-700">
                  <span className="font-semibold">Embajada:</span> {itinerary.emergencyContacts.embassy}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Days */}
      <div>
        <h3 className="font-bold text-gray-900 text-lg mb-4">Día a día</h3>
        {itinerary.days.map((day) => (
          <DayCard key={day.day} day={day} />
        ))}
      </div>
    </div>
  );
}
