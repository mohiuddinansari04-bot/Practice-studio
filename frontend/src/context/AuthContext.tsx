import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  school: { id: string; name: string } | null;
}

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(() => localStorage.getItem("edumanage_token"));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("edumanage_user");
    return saved ? (JSON.parse(saved) as AuthUser) : null;
  });

  const value = useMemo<AuthContextValue>(() => ({
    token,
    user,
    setSession: (nextToken, nextUser) => {
      localStorage.setItem("edumanage_token", nextToken);
      localStorage.setItem("edumanage_user", JSON.stringify(nextUser));
      setToken(nextToken);
      setUser(nextUser);
    },
    logout: () => {
      localStorage.removeItem("edumanage_token");
      localStorage.removeItem("edumanage_user");
      setToken(null);
      setUser(null);
    }
  }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
