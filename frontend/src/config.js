const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = (configuredApiUrl || "http://127.0.0.1:5000/api").replace(/\/$/, "");
export default API_BASE_URL;
