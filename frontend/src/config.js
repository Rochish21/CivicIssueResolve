const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = (configuredApiUrl || "http://127.0.0.1:5000/api").replace(/\/$/, "");

export const getIssueImageUrl = (imageUrl) => {
  if (!imageUrl) return "";
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;

  const filename = imageUrl.replace(/^\/?uploads\//, "");
  return `${API_BASE_URL}/uploads/${encodeURIComponent(filename)}`;
};

export default API_BASE_URL;
