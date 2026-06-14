import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { toast } from "sonner";

export type UserRole = "ADMIN" | "TRAINER" | "TRAINEE" | "CLIENT";

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  trainerId?: string;
  traineeId?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing token on mount
    const token = localStorage.getItem("accessToken");
    const storedUser = localStorage.getItem("user");
    if (token && storedUser) {
        try {
            setUser(JSON.parse(storedUser));
        } catch(e) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
        }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    setIsLoading(true);
    try {
      // Fetch JWT token from Django Backend
      const response = await fetch("http://localhost:8000/api/token/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error("Invalid username or password");
      }

      const data = await response.json();
      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);

      // Now fetch user details (for simplicity using a mock fetch decode approach here,
      // but ideally you'd have a /api/users/me/ endpoint on django)
      const userRes = await fetch(`http://localhost:8000/api/users/`);
      const userData = await userRes.json();
      
      let loggedInUser = userData.find((u: any) => u.username === username);
      
      // Fallback for demo if api user not found by username
      if (!loggedInUser) {
        loggedInUser = {
          id: username,
          username: username,
          role: username === "admin" ? "ADMIN" : username.startsWith("trainer") ? "TRAINER" : username.startsWith("client") ? "CLIENT" : "TRAINEE",
          name: username
        };
      } else {
         // ensure role is set from DB
         loggedInUser = {
             id: loggedInUser.id.toString(),
             username: loggedInUser.username,
             role: loggedInUser.role || (username === "admin" ? "ADMIN" : "TRAINEE"),
             name: loggedInUser.first_name ? `${loggedInUser.first_name} ${loggedInUser.last_name}` : loggedInUser.username
         };
      }

      setUser(loggedInUser);
      localStorage.setItem("user", JSON.stringify(loggedInUser));

      toast.success("Login successful!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An error occurred");
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const nameParts = name.trim().split(" ");
      const firstName = nameParts[0];
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";
      const username = email.split("@")[0] + Math.floor(Math.random() * 1000);

      const response = await fetch("http://127.0.0.1:8000/api/users/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username,
          email: email,
          password: password,
          first_name: firstName,
          last_name: lastName,
          role: "TRAINEE"
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.username?.[0] || err.email?.[0] || "Failed to create account");
      }

      await login(username, password);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Registration failed");
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [login]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    toast.success("Successfully logged out");
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signUp, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

