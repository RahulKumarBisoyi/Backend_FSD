import api from "./api";

export const analyticsService = {
  async getSummary(params = {}) {
    const { data } = await api.get("/analytics/summary", { params });
    return data;
  },
};
