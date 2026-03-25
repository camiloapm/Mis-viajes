"use client";

import { useState, useEffect } from "react";
import {
  Bell, BellOff, Trash2, TrendingDown, Plane, Hotel,
  Package, Clock, CheckCircle, AlertCircle, Plus, RefreshCw, Calendar
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { TravelNotification, PriceAlert } from "@/lib/types";
import {
  getNotifications,
  saveNotifications,
  getPriceAlerts,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deletePriceAlert,
  togglePriceAlert,
  addNotification,
  requestNotificationPermission,
  startPriceMonitoring,
} from "@/lib/notifications";
import { SAMPLE_NOTIFICATIONS } from "@/lib/mock-data";

function NotificationItem({
  notification,
  onDelete,
  onRead,
}: {
  notification: TravelNotification;
  onDelete: () => void;
  onRead: () => void;
}) {
  const typeColors = {
    price_drop: "border-l-green-500 bg-green-50",
    promotion: "border-l-orange-500 bg-orange-50",
    deal: "border-l-purple-500 bg-purple-50",
    reminder: "border-l-blue-500 bg-blue-50",
    info: "border-l-gray-400 bg-gray-50",
  };

  const isExpired = notification.expiresAt && new Date(notification.expiresAt) < new Date();

  return (
    <div
      className={`card border-l-4 ${typeColors[notification.type]} ${
        notification.read ? "opacity-70" : ""
      } p-4 flex gap-3`}
    >
      <div className="text-2xl flex-shrink-0">{notification.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className={`font-semibold text-gray-900 ${!notification.read ? "text-gray-900" : "text-gray-600"}`}>
              {notification.title}
              {!notification.read && (
                <span className="ml-2 w-2 h-2 bg-blue-600 rounded-full inline-block" />
              )}
            </h4>
            <p className="text-sm text-gray-600 mt-0.5">{notification.message}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {!notification.read && (
              <button
                onClick={onRead}
                className="p-1 hover:bg-white rounded-lg transition-colors text-gray-400 hover:text-gray-600"
                title="Marcar como leída"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onDelete}
              className="p-1 hover:bg-white rounded-lg transition-colors text-gray-400 hover:text-red-500"
              title="Eliminar"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {notification.price && notification.originalPrice && (
          <div className="flex items-center gap-2 mt-2">
            <TrendingDown className="w-3.5 h-3.5 text-green-600" />
            <span className="text-gray-400 text-sm line-through">${notification.originalPrice}</span>
            <span className="text-green-700 font-bold">${notification.price}</span>
            <span className="badge badge-green text-xs">
              -{Math.round((1 - notification.price / notification.originalPrice) * 100)}% descuento
            </span>
          </div>
        )}

        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
          {notification.destination && (
            <span className="flex items-center gap-1">📍 {notification.destination}</span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(notification.createdAt).toLocaleString("es-CO", {
              day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
            })}
          </span>
          {isExpired && (
            <span className="badge badge-red">Expirada</span>
          )}
          {notification.expiresAt && !isExpired && (
            <span className="text-orange-500">
              Expira: {new Date(notification.expiresAt).toLocaleDateString("es-CO", { day: "numeric", month: "short" })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function AlertItem({
  alert,
  onDelete,
  onToggle,
}: {
  alert: PriceAlert;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const typeIcon = alert.type === "flight" ? Plane : alert.type === "hotel" ? Hotel : Package;
  const TypeIcon = typeIcon;
  const savings = alert.currentPrice - alert.targetPrice;
  const savingsPercent = Math.round((savings / alert.currentPrice) * 100);

  return (
    <div className={`card p-4 ${!alert.active ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            alert.active ? "bg-blue-50 text-blue-600" : "bg-gray-100 text-gray-400"
          }`}>
            <TypeIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">{alert.destination}</p>
            {alert.originCity && (
              <p className="text-xs text-gray-500">{alert.originCity} → {alert.destination}</p>
            )}
            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
              <Calendar className="w-3 h-3" />
              {new Date(alert.dateRange.start + "T12:00").toLocaleDateString("es-CO", { day: "numeric", month: "short" })}
              {" → "}
              {new Date(alert.dateRange.end + "T12:00").toLocaleDateString("es-CO", { day: "numeric", month: "short" })}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggle}
            className={`p-2 rounded-xl transition-colors ${
              alert.active
                ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
                : "bg-gray-100 text-gray-400 hover:bg-gray-200"
            }`}
            title={alert.active ? "Pausar alerta" : "Activar alerta"}
          >
            {alert.active ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </button>
          <button
            onClick={onDelete}
            className="p-2 rounded-xl bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3 text-sm">
          <div>
            <span className="text-gray-500 text-xs">Precio actual</span>
            <p className="font-semibold text-gray-900">${alert.currentPrice}</p>
          </div>
          <div className="text-gray-300">→</div>
          <div>
            <span className="text-gray-500 text-xs">Precio objetivo</span>
            <p className="font-semibold text-green-700">${alert.targetPrice}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="badge badge-blue text-xs">
            Ahorras ${savings} ({savingsPercent}%)
          </span>
          <p className="text-xs text-gray-400 mt-0.5">
            Revisado: {new Date(alert.lastChecked).toLocaleString("es-CO", {
              hour: "2-digit", minute: "2-digit"
            })}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AlertasPage() {
  const [notifications, setNotifications] = useState<TravelNotification[]>([]);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [activeTab, setActiveTab] = useState<"notifications" | "alerts">("notifications");
  const [monitoring, setMonitoring] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Seed sample notifications if empty
    let notifs = getNotifications();
    if (notifs.length === 0) {
      notifs = SAMPLE_NOTIFICATIONS;
      saveNotifications(notifs);
    }
    setNotifications(notifs);
    setAlerts(getPriceAlerts());
  };

  const handleMarkRead = (id: string) => {
    markAsRead(id);
    loadData();
  };

  const handleMarkAllRead = () => {
    markAllAsRead();
    loadData();
  };

  const handleDeleteNotif = (id: string) => {
    deleteNotification(id);
    loadData();
  };

  const handleDeleteAlert = (id: string) => {
    deletePriceAlert(id);
    loadData();
  };

  const handleToggleAlert = (id: string) => {
    togglePriceAlert(id);
    loadData();
  };

  const handleEnableMonitoring = async () => {
    await requestNotificationPermission();
    setMonitoring(true);

    startPriceMonitoring(
      (notification) => {
        setNotifications((prev) => [notification, ...prev]);
      },
      20000
    );
  };

  const handleAddTestNotif = () => {
    const testNotifs = [
      {
        type: "price_drop" as const,
        title: "¡Precio bajó!",
        message: "Vuelo a tu destino con 18% descuento. ¡Actúa rápido!",
        price: 245,
        originalPrice: 299,
        currency: "USD",
        destination: "Cancún, México",
        read: false,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString(),
        icon: "✈️",
      },
      {
        type: "promotion" as const,
        title: "Hotel con oferta especial",
        message: "Hotel boutique en Cartagena con 25% descuento. Solo 3 habitaciones disponibles.",
        price: 89,
        originalPrice: 119,
        currency: "USD",
        destination: "Cartagena, Colombia",
        read: false,
        icon: "🏨",
      },
    ];
    const notif = addNotification(testNotifs[Math.floor(Math.random() * testNotifs.length)]);
    setNotifications((prev) => [notif, ...prev]);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-2">
            <Bell className="w-8 h-8 text-orange-500" />
            Alertas y notificaciones
          </h1>
          <p className="text-gray-500">Gestiona tus alertas de precios y notificaciones</p>
        </div>

        {/* Monitoring status */}
        <div className={`card p-4 mb-6 flex items-center justify-between flex-wrap gap-3 ${
          monitoring ? "bg-green-50 border-green-200" : "bg-blue-50 border-blue-100"
        }`}>
          <div className="flex items-center gap-3">
            {monitoring ? (
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            ) : (
              <Bell className="w-5 h-5 text-blue-600" />
            )}
            <div>
              <p className={`font-semibold text-sm ${monitoring ? "text-green-800" : "text-blue-800"}`}>
                {monitoring ? "Monitoreo activo" : "Activar monitoreo de precios"}
              </p>
              <p className={`text-xs ${monitoring ? "text-green-600" : "text-blue-600"}`}>
                {monitoring
                  ? "Recibirás notificaciones cuando encuentre buenas ofertas"
                  : "Te avisamos cuando bajen los precios de tus destinos"}
              </p>
            </div>
          </div>
          {!monitoring && (
            <button
              onClick={handleEnableMonitoring}
              className="btn-primary py-2 text-sm flex items-center gap-2"
            >
              <Bell className="w-4 h-4" />
              Activar alertas
            </button>
          )}
          {monitoring && (
            <span className="badge badge-green">✓ Activo</span>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setActiveTab("notifications")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === "notifications"
                ? "bg-blue-600 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Bell className="w-4 h-4" />
            Notificaciones
            {unreadCount > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                activeTab === "notifications" ? "bg-white text-blue-700" : "bg-red-500 text-white"
              }`}>
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("alerts")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === "alerts"
                ? "bg-blue-600 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            Mis alertas
            {alerts.length > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                activeTab === "alerts" ? "bg-white text-blue-700" : "bg-blue-100 text-blue-700"
              }`}>
                {alerts.length}
              </span>
            )}
          </button>
        </div>

        {/* Notifications Tab */}
        {activeTab === "notifications" && (
          <>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <p className="text-sm text-gray-500">
                {unreadCount > 0 ? (
                  <span className="text-blue-700 font-semibold">{unreadCount} sin leer</span>
                ) : (
                  "Todo leído"
                )}
                {" · "}{notifications.length} total
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleAddTestNotif}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Simular oferta
                </button>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Marcar todo como leído
                  </button>
                )}
                <button
                  onClick={loadData}
                  className="p-1.5 rounded-lg bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <Bell className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium text-gray-500">Sin notificaciones</p>
                <p className="text-sm">Activa el monitoreo para recibir alertas de precios</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onDelete={() => handleDeleteNotif(notification.id)}
                    onRead={() => handleMarkRead(notification.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Alerts Tab */}
        {activeTab === "alerts" && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">
                {alerts.filter((a) => a.active).length} alerta{alerts.filter((a) => a.active).length !== 1 ? "s" : ""} activa{alerts.filter((a) => a.active).length !== 1 ? "s" : ""}
              </p>
              <div className="flex gap-2">
                <a
                  href="/vuelos"
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Nueva alerta de vuelo
                </a>
                <a
                  href="/hoteles"
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Nueva alerta hotel
                </a>
              </div>
            </div>

            {alerts.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <AlertCircle className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium text-gray-500">Sin alertas configuradas</p>
                <p className="text-sm mb-6">Crea alertas desde la búsqueda de vuelos o hoteles</p>
                <div className="flex gap-3 justify-center">
                  <a href="/vuelos" className="btn-primary text-sm py-2.5">
                    Buscar vuelos
                  </a>
                  <a href="/hoteles" className="btn-secondary text-sm py-2.5">
                    Buscar hoteles
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <AlertItem
                    key={alert.id}
                    alert={alert}
                    onDelete={() => handleDeleteAlert(alert.id)}
                    onToggle={() => handleToggleAlert(alert.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
