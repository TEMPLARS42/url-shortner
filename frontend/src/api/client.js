import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.detail || err.response?.data?.message || err.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export const urlsApi = {
  shorten: (payload) => api.post("/shorten", payload).then((r) => r.data),
  list: (skip = 0, limit = 50) => api.get("/urls", { params: { skip, limit } }).then((r) => r.data),
  delete: (shortCode) => api.delete(`/urls/${shortCode}`).then((r) => r.data),
  stats: () => api.get("/stats", { baseURL: "/" }).then((r) => r.data),
};

export const analyticsApi = {
  get: (shortCode) => api.get(`/analytics/${shortCode}`).then((r) => r.data),
};

export default api;
