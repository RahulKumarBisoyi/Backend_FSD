import api from "./api";

export const authService = {
  async login(credentials) {
    const { data } = await api.post("/auth/login", credentials);
    return data;
  },
  async register(payload) {
    const { data } = await api.post("/auth/register", payload);
    return data;
  },
  async getProfile() {
    const { data } = await api.get("/auth/me");
    return data.user;
  },
  async updateProfile(updates) {
    const { data } = await api.patch("/auth/me", updates);
    return data.user;
  },
};
