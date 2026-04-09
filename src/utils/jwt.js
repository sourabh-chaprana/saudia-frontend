// Utility functions to decode JWT token and get expiry time

/**
 * Decode JWT token without verification (for client-side display only)
 * @param {string} token - JWT token
 * @returns {object|null} - Decoded token payload or null if invalid
 */
export const decodeToken = (token) => {
  try {
    if (!token) return null;
    
    // Split token into parts
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    // Decode payload (second part)
    const payload = parts[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    
    return decoded;
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

/**
 * Get remaining time in milliseconds until token expires
 * @param {string} token - JWT token
 * @returns {number|null} - Remaining milliseconds or null if invalid/expired
 */
export const getTokenRemainingTime = (token) => {
  try {
    const decoded = decodeToken(token);
    if (!decoded || !decoded.exp) return null;

    const expiryTime = decoded.exp * 1000; // Convert to milliseconds
    const currentTime = Date.now();
    const remaining = expiryTime - currentTime;

    return remaining > 0 ? remaining : 0;
  } catch (error) {
    console.error('Error getting token remaining time:', error);
    return null;
  }
};

/**
 * Format milliseconds to readable time string
 * @param {number} ms - Milliseconds
 * @returns {string} - Formatted time string (e.g., "5m 30s" or "Expired")
 */
export const formatRemainingTime = (ms) => {
  if (ms === null || ms === undefined || ms <= 0) return 'Expired';

  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    const remainingMinutes = minutes % 60;
    const remainingSeconds = seconds % 60;
    return `${hours}h ${remainingMinutes}m ${remainingSeconds}s`;
  } else if (minutes > 0) {
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  } else {
    return `${seconds}s`;
  }
};

