import { TravelNotification, PriceAlert } from "./types";

const NOTIFICATIONS_KEY = "mis-viajes-notifications";
const ALERTS_KEY = "mis-viajes-alerts";

export function getNotifications(): TravelNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(NOTIFICATIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveNotifications(notifications: TravelNotification[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
}

export function addNotification(notification: Omit<TravelNotification, "id" | "createdAt">): TravelNotification {
  const newNotification: TravelNotification = {
    ...notification,
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
  };
  const notifications = getNotifications();
  notifications.unshift(newNotification);
  // Keep max 50 notifications
  const trimmed = notifications.slice(0, 50);
  saveNotifications(trimmed);
  return newNotification;
}

export function markAsRead(id: string): void {
  const notifications = getNotifications();
  const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  saveNotifications(updated);
}

export function markAllAsRead(): void {
  const notifications = getNotifications();
  const updated = notifications.map((n) => ({ ...n, read: true }));
  saveNotifications(updated);
}

export function deleteNotification(id: string): void {
  const notifications = getNotifications();
  const updated = notifications.filter((n) => n.id !== id);
  saveNotifications(updated);
}

export function getUnreadCount(): number {
  return getNotifications().filter((n) => !n.read).length;
}

// Price Alerts
export function getPriceAlerts(): PriceAlert[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(ALERTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function savePriceAlert(alert: Omit<PriceAlert, "id" | "createdAt" | "lastChecked">): PriceAlert {
  const newAlert: PriceAlert = {
    ...alert,
    id: `alert-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
    lastChecked: new Date().toISOString(),
  };
  const alerts = getPriceAlerts();
  alerts.push(newAlert);
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
  return newAlert;
}

export function deletePriceAlert(id: string): void {
  const alerts = getPriceAlerts();
  const updated = alerts.filter((a) => a.id !== id);
  localStorage.setItem(ALERTS_KEY, JSON.stringify(updated));
}

export function togglePriceAlert(id: string): void {
  const alerts = getPriceAlerts();
  const updated = alerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
  localStorage.setItem(ALERTS_KEY, JSON.stringify(updated));
}

// Browser Push Notifications
export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) {
    console.warn("Este navegador no soporta notificaciones de escritorio");
    return false;
  }
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;

  const permission = await Notification.requestPermission();
  return permission === "granted";
}

export function sendBrowserNotification(
  title: string,
  options: { body: string; icon?: string; badge?: string; tag?: string }
): void {
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  new Notification(title, {
    ...options,
    icon: options.icon || "/favicon.ico",
  });
}

// Simulate price monitoring (polls every N seconds in demo)
export function startPriceMonitoring(
  onNewDeal: (notification: TravelNotification) => void,
  intervalMs: number = 30000
): () => void {
  const deals = [
    {
      type: "price_drop" as const,
      title: "¡Precio bajó en vuelo!",
      message: "Vuelo a Cancún bajó 22%. Ahora desde $189",
      price: 189,
      originalPrice: 243,
      currency: "USD",
      destination: "Cancún, México",
      icon: "✈️",
    },
    {
      type: "promotion" as const,
      title: "Oferta hotel de lujo",
      message: "Hotel 5 estrellas en Barcelona con 30% descuento. Desde $110/noche",
      price: 110,
      originalPrice: 157,
      currency: "USD",
      destination: "Barcelona, España",
      icon: "🏨",
    },
    {
      type: "deal" as const,
      title: "¡Paquete vacacional!",
      message: "Vuelo + 7 noches en Miami desde $850 por persona",
      price: 850,
      currency: "USD",
      destination: "Miami, Florida",
      icon: "🎉",
    },
    {
      type: "price_drop" as const,
      title: "¡Vuelo directo con descuento!",
      message: "BOG → MAD sin escala bajó $80. Ahora desde $610",
      price: 610,
      originalPrice: 690,
      currency: "USD",
      destination: "Madrid, España",
      icon: "✈️",
    },
  ];

  let index = 0;
  const interval = setInterval(() => {
    const deal = deals[index % deals.length];
    const notification = addNotification({
      ...deal,
      read: false,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    });
    onNewDeal(notification);

    sendBrowserNotification(deal.title, {
      body: deal.message,
      tag: `deal-${index}`,
    });

    index++;
  }, intervalMs);

  return () => clearInterval(interval);
}
