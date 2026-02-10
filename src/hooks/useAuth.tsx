import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from "react";
import api, { User } from "@/lib/api";

type AppRole = "admin" | "user" | "therapist";

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: AppRole | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  role: null,
  loading: true,
  signOut: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = api.getToken();

      if (storedToken) {
        setToken(storedToken);
        try {
          const userData = await api.getMe();
          setUser(userData);
          setRole(userData.role as AppRole);
        } catch (error) {
          console.error("Error fetching user:", error);
          api.setToken(null);
          setToken(null);
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  const signOut = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      api.setToken(null);
      setToken(null);
      setUser(null);
      setRole(null);
    }
  };

  const refreshUser = async () => {
    const storedToken = api.getToken();
    if (storedToken) {
      try {
        const userData = await api.getMe();
        setUser(userData);
        setRole(userData.role as AppRole);
      } catch (error) {
        console.error("Error refreshing user:", error);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, token, role, loading, signOut, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
