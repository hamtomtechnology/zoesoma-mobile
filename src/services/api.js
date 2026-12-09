import axios from 'axios';
import { getSession, clearSession } from './storage';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.zoesomaintegratedconsultancy.com/api',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  timeout: 20000
});

api.interceptors.request.use(async (config) => {
  const { token } = await getSession();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) await clearSession();
    const message = error.response?.data?.message || error.response?.data?.errors?.email?.[0] || 'We could not complete that request.';
    const normalized = new Error(message);
    normalized.response = error.response;
    return Promise.reject(normalized);
  }
);

export async function getData(path, config) {
  const response = await api.get(path, config);
  return response.data?.data ?? response.data;
}

export async function postData(path, body) {
  const response = await api.post(path, body);
  return response.data?.data ?? response.data;
}

// Laravel's news CMS accepts multipart form data so images and article fields
// can be submitted together. Removing the JSON content type lets Axios add the
// correct multipart boundary automatically.
export async function postFormData(path, body) {
  const response = await api.post(path, body, { headers: { 'Content-Type': undefined } });
  return response.data?.data ?? response.data;
}

export async function patchData(path, body = {}) {
  const response = await api.patch(path, body);
  return response.data?.data ?? response.data;
}

export async function deleteData(path) {
  const response = await api.delete(path);
  return response.data?.data ?? response.data;
}
