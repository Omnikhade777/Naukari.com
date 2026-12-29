import axios from "axios";
export const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "https://naukari-com-wbg7.onrender.com";

export const api = axios.create({
  baseURL: BACKEND_URL + "/api/v1",
  timeout: 45000,
});
api.interceptors.request.use((config) => {
  const url = config.url || "";
  const admin = url.startsWith("/admin");
  const key = admin ? "admintoken" : "token";
  const token = localStorage.getItem(key);
  if (token && !url.includes("auth/") && url !== "/adminjobhandler/alljobpost")
    config.headers.Authorization = token;
  return config;
});
api.interceptors.response.use(
  (response) => {
    if (response.data?.error)
      throw new Error("Could not load your data. Please try again.");
    if (response.status !== 204 && typeof response.data !== "object")
      throw new Error("Unexpected server response.");
    return response;
  },
  (error) => {
    const status = error.response?.status;
    if (status === 403) {
      const admin = error.config.url.startsWith("/admin");
      localStorage.removeItem(admin ? "admintoken" : "token");
      window.location.replace(admin ? "/signin" : "/user-signin");
    }
    return Promise.reject(error);
  },
);

export function message(error: unknown) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 400 && error.config?.url?.includes("/signin"))
      return "Check your email and password.";
    if (status === 404 && error.config?.url?.includes("/signin"))
      return "Account not found. Check your email and account type.";
    if (status && status < 500 && error.response?.data?.message)
      return String(error.response.data.message);
    if (error.code === "ECONNABORTED")
      return "The request timed out. Check your details and try again.";
  }
  return "The service is unavailable right now. Please try again.";
}

export type Job = {
  id: string;
  title: string;
  description: string;
  postedAt: string;
  deadline: string;
  location: string | null;
  salary: string | null;
  jobtype: string | null;
  skillsrequired: string[];
  adminId: string;
  isActive: boolean;
};
export function date(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function skills(value: string) {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
