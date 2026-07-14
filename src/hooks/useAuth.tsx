"use client";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface LoginResponse {
  login: {
    authToken: string;
    user: AuthUser;
  };
}

const LOGIN = /* GraphQL */ `
  mutation Login($username: String!, $password: String!) {
    login(input: { username: $username, password: $password }) {
      authToken
      user {
        id
        name
        email
      }
    }
  }
`;

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isPending: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (username: string, password: string) => {
    setIsPending(true);
    setError(null);
    try {
      const data = await wpGraphqlMutate<
        LoginResponse,
        { username: string; password: string }
      >(LOGIN, { username, password });
      setUser(data.login.user);
      setToken(data.login.authToken);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
      setUser(null);
      setToken(null);
      return false;
    } finally {
      setIsPending(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: token !== null,
      isPending,
      error,
      login,
      logout,
    }),
    [user, token, isPending, error, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an <AuthProvider>");
  return ctx;
}
