import api from "./api";

export const expenseService = {
  async list(params = {}) {
    const { data } = await api.get("/expenses", { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post("/expenses", payload);
    return data.expense;
  },
  async update(id, payload) {
    const { data } = await api.put(`/expenses/${id}`, payload);
    return data.expense;
  },
  async remove(id) {
    const { data } = await api.delete(`/expenses/${id}`);
    return data;
  },
  async getCategories() {
    const { data } = await api.get("/expenses/categories");
    return data;
  },
  async exportCsv(params = {}) {
    const response = await api.get("/expenses/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },
};
