/**
 * Frontend configuration — single source of truth.
 * Values align with Config/global.yaml.
 */

const API_HOST = import.meta.env.VITE_API_HOST ?? "http://localhost:8000";
const API_PREFIX = import.meta.env.VITE_API_PREFIX ?? "/api/v1";

/** Fully qualified API base URL, e.g. "http://localhost:8000/api/v1" */
export const API_BASE_URL = `${API_HOST}${API_PREFIX}`;

/** Raw host for non-API routes (e.g. export download) */
export const API_HOST_URL = API_HOST;
