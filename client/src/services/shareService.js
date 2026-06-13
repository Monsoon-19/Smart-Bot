import api from './api';

export const createShare = (conversationId) => api.post(`/share/${conversationId}`);
export const getSharedChat = (shareId) => api.get(`/share/${shareId}`);
export const deleteShare = (shareId) => api.delete(`/share/${shareId}`);
