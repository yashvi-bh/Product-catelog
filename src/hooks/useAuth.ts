import { useAuthStore } from '@/store/authStore';
import axios from 'axios';

const API_BASE = '/api/auth';

export function useAuth() {
  const { setAuth, logout, token, user, isAuthenticated } = useAuthStore();

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(`${API_BASE}/login`, {
        email,
        password,
      });

      const { token: authToken, user: authUser } = response.data;
      setAuth(authToken, authUser);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          error.response?.data?.error || 'Login failed'
        );
      }
      throw new Error(error instanceof Error ? error.message : 'Login failed');
    }
  };

  const logoutUser = async () => {
    try {
      await axios.post(`${API_BASE}/logout`);
    } catch (error) {
      console.error('Logout request failed, logging out locally', error);
    } finally {
      logout();
    }
  };

  const verifyAuth = async () => {
    try {
      const response = await axios.get(`${API_BASE}/verify`);
      if (response.data.authenticated) {
        // Refresh token if necessary or just maintain state
        return true;
      }
      logout();
      return false;
    } catch {
      logout();
      return false;
    }
  };

  return {
    token,
    user,
    isAuthenticated,
    login,
    logout: logoutUser,
    verifyAuth,
  };
}
