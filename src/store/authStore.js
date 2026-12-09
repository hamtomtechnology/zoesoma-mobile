import { create } from 'zustand';
import { api } from '../services/api';
import { clearSession, getSession, saveSession } from '../services/storage';

export const useAuthStore = create((set) => ({
  user: null,
  ready: false,
  loading: false,
  error: '',
  hydrate: async () => {
    const session = await getSession();
    if (!session.token) return set({ ready: true });
    try {
      const response = await api.get('/user');
      const user = response.data?.data;
      await saveSession(session.token, user);
      set({ user, ready: true });
    } catch (error) {
      // Keep a valid local session during temporary connectivity/API outages.
      // Only an explicit unauthorized response means the token is no longer valid.
      if (error.response?.status === 401) {
        await clearSession();
        set({ user: null, ready: true });
      } else if (session.user) {
        set({ user: session.user, ready: true });
      } else {
        set({ user: null, ready: true });
      }
    }
  },
  login: async (email, password, portalRole = null) => {
    set({ loading: true, error: '' });
    try {
      const response = await api.post('/login', { email, password, portal_role: portalRole, device_name: 'Zoesoma Mobile' });
      const { token, user } = response.data.data;
      await saveSession(token, user);
      set({ user, ready: true, loading: false });
    } catch (error) {
      set({ loading: false, error: error.message || 'Unable to sign in.' });
      throw error;
    }
  },
  logout: async () => {
    try { await api.post('/logout'); } catch { /* local logout still completes */ }
    await clearSession();
    set({ user: null });
  }
}));
