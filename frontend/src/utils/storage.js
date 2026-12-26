// Versioned storage keys (_v4) ensure Complaint Management terminology & settings load cleanly
const STORAGE_KEYS = {
  AUTH_USER: 'unidesk_auth_user_v4',
  REMEMBERED_EMAIL: 'unidesk_remembered_email_v4',
  USERS: 'unidesk_users_v4',
  COMPLAINTS: 'unidesk_complaints_v4',
  NOTIFICATIONS: 'unidesk_notifications_v4',
  SETTINGS: 'unidesk_settings_v4',
  COMPLAINT_SEQ: 'unidesk_complaint_seq_v4',
};

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`UniDesk: Failed to read localStorage key "${key}"`, err);
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`UniDesk: Failed to write localStorage key "${key}"`, err);
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn(`UniDesk: Failed to remove localStorage key "${key}"`, err);
  }
}

export function clearAllUniDeskStorage() {
  Object.values(STORAGE_KEYS).forEach((key) => removeStorage(key));
}

export { STORAGE_KEYS };
