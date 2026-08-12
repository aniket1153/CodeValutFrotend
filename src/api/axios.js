import axios from "axios";

// Backend API (Vercel)
const API_BASE_URL = "https://code-valut-backend.vercel.app/api";

const API = axios.create({
  baseURL: API_BASE_URL,
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("accessToken") || localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

let refreshing = null;

API.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    if (status !== 401 || original?._retry) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken || original?.url?.includes("/auth/refresh")) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!window.location.pathname.startsWith("/share") && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }

    try {
      original._retry = true;
      if (!refreshing) {
        refreshing = API.post("/auth/refresh", { refreshToken }).finally(() => {
          refreshing = null;
        });
      }
      const res = await refreshing;
      const { accessToken, refreshToken: nextRefresh, user } = res.data.data;
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", nextRefresh);
      localStorage.setItem("token", accessToken);
      if (user) localStorage.setItem("user", JSON.stringify(user));
      original.headers.Authorization = `Bearer ${accessToken}`;
      return API(original);
    } catch (refreshError) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      return Promise.reject(refreshError);
    }
  }
);

export default API;
