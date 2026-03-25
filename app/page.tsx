"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plane, Hotel, Map, Bell, Search, TrendingDown,
  Star, ArrowRight, Sparkles, Shield, Clock
} from "lucide-react";
import Navbar from "@/components/Navbar";
import NotificationToast from "@/components/NotificationToast";
import { POPULAR_DESTINATIONS, SAMPLE_NOTIFICATIONS } from "@/lib/mock-data";
import { TravelNotification } from "@/lib/types";
import {
  startPriceMonitoring,
  requestNotificationPermission,
  getNotifications,
  saveNotifications,
} from "@/lib/notifications";

export default function HomePage() {
  const [toastNotification, setToastNotification] = useState<TravelNotification | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [monitoringActive, setMonitoringActive] = useState(false);

  useEffect(() => {
    // Seed initial notifications if empty
    const existing = getNotifications();
    if (existing.length === 0) {
      saveNotifications(SAMPLE_NOTIFICATIONS);
    }

    // Show first notification as toast after 3s
    setTimeout(() => {
      setToastNotification(SAMPLE_NOTIFICATIONS[0]);
    }, 3000);
  }, []);

  const handleEnableAlerts = async () => {
    const granted = await requestNotificationPermission();
    if (granted || true) {
      setMonitoringActive(true);
      const stop = startPriceMonitoring(
        (notification) => {
          setToastNotification(notification);
        },
        45000 // Every 45 seconds for demo
      );
      // Store cleanup in window for demo
      (window as unknown as Record<string, unknown>).__stopMonitoring = stop;
    }
  };

  const filteredDestinations = POPULAR_DESTINATIONS.filter(
    (d) =>
      !searchQuery ||
      d.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const features = [
    {
      icon: Plane,
      title: "Vuelos más baratos",
      description: "Comparamos cientos de aerolíneas para encontrar el mejor precio disponible.",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      icon: Hotel,
      title: "Mejores alojamientos",
      description: "Hoteles con la mejor relación calidad-precio según miles de reseñas.",
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      icon: Map,
      title: "Itinerario con IA",
      description: "Claude AI crea tu itinerario personalizado día a día con actividades y consejos.",
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      icon: Bell,
      title: "Alertas de precios",
      description: "Recibe notificaciones instantáneas cuando bajen los precios de tus destinos.",
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
  ];

  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <section className="hero-gradient text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Agente de viajes con Inteligencia Artificial
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 leading-tight">
            Tu viaje perfecto,<br />
            <span className="text-sky-300">sin complicaciones</span>
          </h1>
          <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto leading-relaxed">
            Encontramos los vuelos más económicos, los mejores alojamientos y creamos tu
            itinerario personalizado con IA. ¡Todo en un solo lugar!
          </p>

          {/* Quick Search */}
          <div className="bg-white rounded-2xl p-2 max-w-xl mx-auto shadow-2xl">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-gray-400 ml-3" />
              <input
                type="text"
                placeholder="¿A dónde quieres viajar?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 py-3 px-2 text-gray-800 outline-none bg-transparent placeholder-gray-400"
              />
              <Link
                href={`/vuelos${searchQuery ? `?destination=${encodeURIComponent(searchQuery)}` : ""}`}
                className="btn-primary py-2.5 px-5 text-sm whitespace-nowrap"
              >
                Buscar
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 mt-6 text-blue-100 text-sm flex-wrap">
            <div className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-green-400" />
              Seguro y confiable
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-green-400" />
              Mejores precios
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-green-400" />
              Alertas en tiempo real
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">
            Todo lo que necesitas para viajar
          </h2>
          <p className="text-center text-gray-500 mb-12">Un solo agente, todo cubierto</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="card p-6 hover:shadow-lg transition-shadow">
                  <div className={`w-12 h-12 ${feature.bg} rounded-2xl flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Price Alert CTA */}
      <section className="py-10 px-4 bg-gradient-to-r from-blue-600 to-sky-500">
        <div className="max-w-3xl mx-auto text-center text-white">
          <Bell className="w-10 h-10 mx-auto mb-3 animate-bounce-subtle" />
          <h2 className="text-2xl font-bold mb-2">Activa las alertas de precios</h2>
          <p className="text-blue-100 mb-5 text-sm">
            Te notificamos al instante cuando encuentre una promoción en tus destinos favoritos
          </p>
          <button
            onClick={handleEnableAlerts}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${
              monitoringActive
                ? "bg-green-400 text-green-900 cursor-default"
                : "bg-white text-blue-700 hover:bg-blue-50 shadow-lg hover:shadow-xl active:scale-95"
            }`}
          >
            {monitoringActive ? "✓ Alertas activadas" : "Activar alertas gratis"}
          </button>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Destinos populares</h2>
              <p className="text-gray-500 mt-1">Los más buscados esta temporada</p>
            </div>
            <Link href="/vuelos" className="btn-secondary flex items-center gap-2 text-sm">
              Ver todos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.slice(0, 6).map((dest) => (
              <Link
                key={dest.id}
                href={`/vuelos?destination=${encodeURIComponent(dest.city + " (" + dest.code + ")")}`}
                className="group card overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-400 to-sky-600">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dest.imageUrl}
                    alt={dest.city}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-4 text-white">
                    <h3 className="text-xl font-bold">{dest.city}</h3>
                    <p className="text-sm text-white/80">{dest.country}</p>
                  </div>
                  <div className="absolute top-3 right-3 bg-white rounded-xl px-2 py-1">
                    <span className="text-xs font-bold text-gray-700">Desde </span>
                    <span className="text-sm font-bold text-blue-700">${dest.avgFlightPrice}</span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {dest.popularFor.slice(0, 3).map((tag) => (
                      <span key={tag} className="badge badge-blue text-xs">{tag}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>🌡️ {dest.avgTemperature}</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{dest.safetyRating}/10</span>
                    </div>
                    <span>🏨 Desde ${dest.avgHotelPrice}/noche</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-10 px-4 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { href: "/vuelos", icon: "✈️", label: "Buscar vuelos", desc: "Compara precios" },
              { href: "/hoteles", icon: "🏨", label: "Buscar hoteles", desc: "Mejores precios" },
              { href: "/itinerario", icon: "🗺️", label: "Crear itinerario", desc: "Con IA" },
              { href: "/alertas", icon: "🔔", label: "Mis alertas", desc: "Gestionar alertas" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="card p-4 text-center hover:shadow-md transition-shadow group"
              >
                <div className="text-3xl mb-2">{item.icon}</div>
                <p className="font-semibold text-gray-900 text-sm group-hover:text-blue-700 transition-colors">
                  {item.label}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4 text-center text-sm">
        <p className="mb-1">
          <span className="text-white font-semibold">MisViajes</span> — Tu agente de viajes inteligente
        </p>
        <p>Powered by Claude AI · Los precios son referenciales y pueden variar</p>
      </footer>

      {/* Toast Notification */}
      {toastNotification && (
        <NotificationToast
          notification={toastNotification}
          onClose={() => setToastNotification(null)}
        />
      )}
    </>
  );
}
