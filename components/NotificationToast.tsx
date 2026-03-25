"use client";

import { useEffect, useState } from "react";
import { X, TrendingDown } from "lucide-react";
import { TravelNotification } from "@/lib/types";

interface NotificationToastProps {
  notification: TravelNotification;
  onClose: () => void;
}

export default function NotificationToast({ notification, onClose }: NotificationToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = {
    price_drop: "from-green-500 to-emerald-600",
    promotion: "from-orange-500 to-amber-600",
    deal: "from-purple-500 to-indigo-600",
    reminder: "from-blue-500 to-cyan-600",
    info: "from-gray-500 to-slate-600",
  };

  return (
    <div
      className={`notification-enter fixed bottom-4 right-4 z-50 transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden max-w-sm w-full">
        <div className={`bg-gradient-to-r ${bgColors[notification.type]} px-4 py-2`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">{notification.icon}</span>
              <p className="text-white font-semibold text-sm">{notification.title}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="px-4 py-3">
          <p className="text-gray-700 text-sm">{notification.message}</p>
          {notification.price && notification.originalPrice && (
            <div className="flex items-center gap-2 mt-2">
              <TrendingDown className="w-4 h-4 text-green-600" />
              <span className="text-gray-400 text-sm line-through">
                ${notification.originalPrice}
              </span>
              <span className="text-green-600 font-bold text-base">
                ${notification.price}
              </span>
              <span className="badge badge-green text-xs">
                -{Math.round((1 - notification.price / notification.originalPrice) * 100)}%
              </span>
            </div>
          )}
          {notification.destination && (
            <p className="text-xs text-gray-400 mt-1">📍 {notification.destination}</p>
          )}
        </div>
      </div>
    </div>
  );
}
