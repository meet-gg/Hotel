import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { authApi, type SignupPayload } from '../api/auth';
import { getApiErrorMessage, setAuthToken } from '../api/client';
import type { AuthState, User } from '../types';

const TOKEN_STORAGE_KEY = 'hotel_token';
const USER_STORAGE_KEY = 'hotel_user';

export interface AuthContextValue extends AuthState {
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (payload: SignupPayload) => Promise<User>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((token: string, user: User) => {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    setAuthToken(token);
    setAuthState({ token, user });
  }, []);

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
    setAuthToken(null);
    setAuthState({ token: null, user: null });
  }, []);

  useEffect(() => {
    try {
      const storedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
      const storedUser = window.localStorage.getItem(USER_STORAGE_KEY);

      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser) as User;
        setAuthToken(storedToken);
        setAuthState({ token: storedToken, user: parsedUser });
      }
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await authApi.login({ email, password });

      if (!response.data.success || !response.data.data?.token || !response.data.data?.user) {
        throw new Error(response.data.error ?? 'Unable to sign in at the moment.');
      }

      persistSession(response.data.data.token, response.data.data.user);
      return response.data.data.user;
    },
    [persistSession],
  );

  const signup = useCallback(async (payload: SignupPayload) => {
    try {
      const response = await authApi.signup(payload);

      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? 'Unable to create your account right now.');
      }

      return response.data.data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to create your account right now.'));
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: authState.user,
      token: authState.token,
      isLoading,
      login,
      signup,
      logout,
    }),
    [authState.token, authState.user, isLoading, login, logout, signup],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
