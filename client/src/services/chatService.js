import api from './api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getConversations = (params = {}) => api.get('/conversations', { params });
export const createConversation = (data) => api.post('/conversations', data);
export const updateConversation = (id, data) => api.put(`/conversations/${id}`, data);
export const deleteConversation = (id) => api.delete(`/conversations/${id}`);
export const restoreConversation = (id) => api.post(`/conversations/${id}/restore`);
export const permanentDeleteConversation = (id) => api.delete(`/conversations/${id}/permanent`);
export const deleteAllConversations = () => api.delete('/conversations/all');

export const getMessages = (conversationId) => api.get(`/messages/${conversationId}`);
export const deleteMessage = (id) => api.delete(`/messages/${id}`);
export const editMessage = (id, content) => api.put(`/messages/${id}`, { content });

/**
 * Send message with SSE streaming
 * @returns {{ reader, abort }} reader for streaming and abort function
 */
export const sendMessageStream = (data, signal) => {
  return fetch(`${API_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
    signal,
  });
};

/**
 * Regenerate response from a message with SSE streaming
 */
export const regenerateStream = (messageId, signal) => {
  return fetch(`${API_URL}/messages/${messageId}/regenerate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    signal,
  });
};
