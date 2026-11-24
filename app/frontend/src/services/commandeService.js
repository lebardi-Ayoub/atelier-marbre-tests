import api from "../api/api";

const commandeService = {
  getAll: () => api.get("/commandes"),

  getOne: (id) => api.get(`/commandes/${id}`),

  create: (data) => api.post("/commandes", data),

  update: (id, data) => api.put(`/commandes/${id}`, data),

  delete: (id) => api.delete(`/commandes/${id}`),
};

export default commandeService;