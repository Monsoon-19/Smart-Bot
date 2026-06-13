import api from './api';

export const uploadImage = (file) => {
  const formData = new FormData();
  formData.append('image', file);
  return api.post('/upload/image', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};

export const uploadDocument = (file) => {
  const formData = new FormData();
  formData.append('document', file);
  return api.post('/upload/document', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};
