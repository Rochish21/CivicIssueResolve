import API_BASE_URL from "@/config";
import React, { createContext, useContext, useState, useEffect } from "react";

export type UserRole = "citizen" | "authority";

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  aadhar:string;
  is_head: boolean;
  position?:string;
  pincode:string;
  phone: string;
  department?: string; 
  civicScore?: number;
  created_at?:string 
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  signup: (userData: Partial<User> & { password: string; role: UserRole }) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("civic_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Failed to parse saved user:", error);
        localStorage.removeItem("civic_user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    setIsLoading(true);
    try {
        console.log("here done");
        const response = await fetch(API_BASE_URL + "/users/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
            role,
          }),
        });

        if (!response.ok) {
          throw new Error("Invalid credentials or server error");
        }

        const data = await response.json();
        const loggedInUser: User = {
          id: data.id,
          name: data.username,
          email: data.email,
          role: data.role || "citizen",
          phone: data.phone || "",
          created_at:data.created_at || "00-00-0000",
          pincode:data.pincode || "0000",
          is_head:data.is_head|| false,
          ...(data.role === "citizen" && { civicScore: data.civic_score || 0 }),
          ...(data.role === "authority" && { department: data.department || "Public Works" }),
        };
        localStorage.setItem("civic_user", JSON.stringify(loggedInUser));
        setUser(loggedInUser);
        return true;
      } catch (error) {
        console.error("Login failed:", error);
        return false;
      } finally {
        setIsLoading(false);
      }
  };

  const signup = async (userData: Partial<User> & { password: string; role: UserRole }): Promise<boolean> => {
    setIsLoading(true);
    try {
    const response = await fetch(API_BASE_URL + "/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role,
        phone: userData.phone,
        position: userData.position || null,
        pincode:userData.pincode,
        aadhar:userData.aadhar,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Signup failed");
    }

    const data = await response.json();
    const newUser: User = {
      id: data.id,
      name: data.username,
      email: data.email,
      role: data.role,
      phone: data.phone,
      ...(data.role === "citizen" && { civicScore: data.civic_score || 0 }),
      ...(data.role === "authority" && { department: data.department }),
    };

    setUser(newUser);
    localStorage.setItem("civic_user", JSON.stringify(newUser));
    return true;
  } catch (error) {
    console.error("Signup failed:", error);
    return false;
  } finally {
    setIsLoading(false);
  }

  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("civic_user");
  };

  const value: AuthContextType = {
    user,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};