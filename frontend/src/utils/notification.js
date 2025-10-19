import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
export async function scheduleNotification({ title, body, date, repeat }) {
  // date must be a JS Date in the future
  if (!date || !(date instanceof Date)) return null;
  const trigger =
    repeat === "none"
      ? date
      : {
          // repeat daily/weekly uses 'seconds' or 'weekday' approach — simple daily/weekly using repeats seconds: undefined, repeats: true,
        };
  // For convenience: handle daily / weekly options
  const options = { content: { title, body }, trigger: null };
  if (repeat === "daily") {
    // schedule at the same hour/minute daily
    const hour = date.getHours();
    const minute = date.getMinutes();
    options.trigger = { hour, minute, repeats: true };
  } else if (repeat === "weekly") {
    const weekday = date.getDay() + 1;
    // 1-7 (Sun-Sat)
    options.trigger = {
      weekday,
      hour: date.getHours(),
      minute: date.getMinutes(),
      repeats: true,
    };
  } else {
    options.trigger = date;
  }
  try {
    const id = await Notifications.scheduleNotificationAsync(options);
    return id;
  } catch (e) {
    console.warn("scheduleNotification error", e);
    return null;
  }
}
export async function cancelNotification(id) {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (e) {
    console.warn("cancelNotification error", e);
  }
}
