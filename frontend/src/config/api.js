/**
 * Centralized API configuration.
 *
 * The base URL is resolved from Vite's environment variables:
 *   - Local development: VITE_API_URL=http://localhost:5000/api  (set in .env.local)
 *   - Production:        Set VITE_API_URL to the Render API URL in Vercel project settings.
 *
 * Import this wherever you need the API base URL instead of hardcoding it.
 */

// Vite embeds VITE_API_URL at build time. Production must never send API calls
// over HTTP from the HTTPS Vercel site; use the Render API if the configured
// value is missing or points to an insecure origin.
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const productionApiUrl = 'https://eventopia-1-5.onrender.com/api';

export const API_URL = import.meta.env.PROD
  ? (configuredApiUrl?.startsWith('https://') ? configuredApiUrl : productionApiUrl)
  : configuredApiUrl || 'http://localhost:5000/api';

// Convenience: the base origin without /api (e.g. "http://localhost:5000").
// Useful if you ever need to construct a non-API URL to the same server.
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export default API_URL;
