"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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

const VIEWER = /* GraphQL */ `
  query Viewer {
    viewer {
      id
      username
      email
    }
  }
`;

interface ViewerResponse {
  viewer: { id: string; username: string; email: string } | null;
}

const REGISTER = /* GraphQL */ `
  mutation RegisterCustomer(
    $username: String!
    $password: String!
    $email: String!
  ) {
    registerCustomer(
      input: { username: $username, password: $password, email: $email }
    ) {
      authToken
      customer {
        id
        username
        email
      }
    }
  }
`;

interface RegisterResponse {
  registerCustomer: {
    authToken: string;
    customer: { id: string; username: string; email: string };
  };
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isPending: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function persistToken(token: string | null) {
  try {
    await fetch("/api/auth", {
      method: token ? "POST" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: token ? JSON.stringify({ token }) : undefined,
    });
  } catch {
    /* best-effort cookie sync */
  }
}

export function AuthProvider({
  children,
  initialToken = null,
}: {
  children: ReactNode;
  initialToken?: string | null;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(initialToken);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || user) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await wpGraphqlMutate<ViewerResponse, Record<string, never>>(
          VIEWER,
          {},
          token,
        );
        if (!cancelled && data.viewer) {
          setUser({
            id: data.viewer.id,
            name: data.viewer.username,
            email: data.viewer.email,
          });
        }
      } catch {
        if (!cancelled) {
          setToken(null);
          void persistToken(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, user]);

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
      await persistToken(data.login.authToken);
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
    void persistToken(null);
  }, []);

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      setIsPending(true);
      setError(null);
      try {
        const data = await wpGraphqlMutate<
          RegisterResponse,
          { username: string; email: string; password: string }
        >(REGISTER, { username, email, password });
        setUser({
          id: data.registerCustomer.customer.id,
          name: data.registerCustomer.customer.username,
          email: data.registerCustomer.customer.email,
        });
        setToken(data.registerCustomer.authToken);
        await persistToken(data.registerCustomer.authToken);
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Registration failed");
        setUser(null);
        setToken(null);
        return false;
      } finally {
        setIsPending(false);
      }
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: token !== null,
      isPending,
      error,
      login,
      register,
      logout,
    }),
    [user, token, isPending, error, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an <AuthProvider>");
  return ctx;
}
