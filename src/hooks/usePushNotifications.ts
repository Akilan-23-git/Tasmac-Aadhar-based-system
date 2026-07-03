import { useAppContext } from '../context/AppContext';
import { AppNotification } from '../types';

export function usePushNotifications() {
  const { updateNotificationPreferences, addToast, notificationPreferences, quietHoursActive } = useAppContext();

  const requestPermission = async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      addToast('error', 'Push notifications are not supported in this browser.');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      
      updateNotificationPreferences({ pushEnabled: granted });
      
      if (granted) {
        addToast('success', 'Push notifications enabled successfully!');
      } else if (permission === 'denied') {
        addToast('error', 'Push notifications blocked. Enable them in your browser settings.');
      } else {
        addToast('warning', 'Push notification permission was dismissed.');
      }
      
      return granted;
    } catch (err) {
      console.error('Error requesting notification permission:', err);
      addToast('error', 'Failed to request notification permission.');
      return false;
    }
  };

  const sendBrowserNotification = (notif: AppNotification): void => {
    if (!("Notification" in window) || Notification.permission !== "granted") {
      return;
    }

    if (notif.priority !== 'CRITICAL' && notif.priority !== 'HIGH') {
      return;
    }

    if (quietHoursActive) {
      return;
    }

    try {
      const truncatedDesc = notif.description.length > 100 
        ? notif.description.substring(0, 97) + "..."
        : notif.description;

      const options: NotificationOptions = {
        body: truncatedDesc,
        icon: '/tn-emblem.png',
        badge: '/tn-emblem.png',
        tag: notif.type,
        requireInteraction: notif.priority === 'CRITICAL',
        silent: !notificationPreferences.soundEnabled,
        data: { notificationId: notif.id, url: '/' },
      };

      const nativeNotification = new window.Notification(notif.title, options);

      nativeNotification.onclick = (e) => {
        e.preventDefault();
        window.focus();
        // Redirect logic if required
        try {
          window.location.hash = "#alerts";
        } catch (e) {}
      };
    } catch (err) {
      console.error('Error triggering local Notification:', err);
    }
  };

  return {
    requestPermission,
    sendBrowserNotification
  };
}
