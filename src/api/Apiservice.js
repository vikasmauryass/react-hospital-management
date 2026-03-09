import axiosInstance from "./axios";

/**
 * Single source of truth for all API calls.
 *
 * Usage:
 *   import api from "../api/apiService";
 *
 *   api.get("/users")
 *   api.post("/auth/register", { name, email, password, pharmacy })
 *   api.put("/users/123", { name: "New Name" })
 *   api.delete("/users/123")
 *   api.get("/users", { params: { page: 1, limit: 10 } })   ← query params
 */

const api = {
  get: (url, config = {}) =>
    axiosInstance.get(url, config).then((res) => res.data),

  post: (url, data = {}, config = {}) =>
    axiosInstance.post(url, data, config).then((res) => res.data),

  put: (url, data = {}, config = {}) =>
    axiosInstance.put(url, data, config).then((res) => res.data),

  patch: (url, data = {}, config = {}) =>
    axiosInstance.patch(url, data, config).then((res) => res.data),

  delete: (url, config = {}) =>
    axiosInstance.delete(url, config).then((res) => res.data),
};

export default api;