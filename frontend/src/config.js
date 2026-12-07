const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
// Use the deployed API as the production-safe fallback. Vercel may build without
// project environment variables if they are missing or assigned to another environment.
const API_BASE_URL = (
  configuredApiUrl || "https://civic-issue-resolve-api.onrender.com/api"
).replace(/\/$/, "");

export const getIssueImageUrl = (imageUrl) => {
  if (!imageUrl) return "";
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;

  const filename = imageUrl.replace(/^\/?uploads\//, "");
  return `${API_BASE_URL}/uploads/${encodeURIComponent(filename)}`;
};

export default API_BASE_URL;
