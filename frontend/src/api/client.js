import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const client = axios.create({ baseURL: BASE_URL });

export const api = {
  createComplaint: () => client.post("/complaints"),
  getComplaint: (id) => client.get(`/complaints/${id}`),
  getMessages: (id) => client.get(`/complaints/${id}/messages`),
  sendChat: (id, message) => client.post(`/complaints/${id}/chat`, { message }),
  uploadDocument: (id, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return client.post(`/complaints/${id}/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  saveComplaint: (id) => client.post(`/complaints/${id}/save`),
  resetComplaint: (id) => client.post(`/complaints/${id}/reset`),
  getCompleteness: (id) => client.get(`/complaints/${id}/completeness`),
  getDuplicates: (id) => client.get(`/complaints/${id}/duplicates`),
};

export default client;
