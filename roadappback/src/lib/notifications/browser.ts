export function isBrowserNotificationSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function ensureBrowserNotificationPermission() {
  if (!isBrowserNotificationSupported()) {
    return "unsupported" as const;
  }

  if (Notification.permission === "granted") {
    return "granted" as const;
  }

  if (Notification.permission === "denied") {
    return "denied" as const;
  }

  return Notification.requestPermission();
}

let alertAudio: HTMLAudioElement | null = null;

function playAlertSound() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    alertAudio ??= new Audio("/sounds/alarm.mp3");
    alertAudio.currentTime = 0;
    void alertAudio.play();
  } catch {
    // Autoplay can be blocked until the user interacts with the page.
  }
}

export function notifyAssignedOrder(order: {
  id: string;
  pickup_address: string | null;
  phone: string | null;
  vehicle_weight_kg?: number | null;
}) {
  if (!isBrowserNotificationSupported() || Notification.permission !== "granted") {
    return;
  }

  const address = order.pickup_address?.trim() || "Нова назначена поръчка";
  const weight =
    order.vehicle_weight_kg != null ? `\nТегло: ${order.vehicle_weight_kg} kg` : "";
  const phone = order.phone?.trim() ? `\nТел: ${order.phone}` : "";

  playAlertSound();

  const notification = new Notification("Нова поръчка", {
    body: `${address}${weight}${phone}`,
    tag: `assigned-order-${order.id}`,
    requireInteraction: true,
    silent: false,
  });

  notification.onclick = () => {
    window.focus();
    notification.close();
  };
}
