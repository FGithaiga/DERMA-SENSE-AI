
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

const TOKEN_KEY = "derma_access_token";

function getStoredToken() {
  return (
    localStorage.getItem(TOKEN_KEY) ||
    sessionStorage.getItem(TOKEN_KEY)
  );
}

function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  }, []);

  const fetchCurrentUser = useCallback(async (accessToken) => {
    return apiRequest(
      "/api/v1/auth/me",
      { method: "GET" },
      accessToken
    );
  }, []);

  // Restore an existing login session.
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const savedToken = getStoredToken();

      if (!savedToken) {
        if (active) {
          setAuthLoading(false);
        }
        return;
      }

      try {
        const profile = await fetchCurrentUser(savedToken);

        if (active) {
          setToken(savedToken);
          setUser(profile);
        }
      } catch {
        clearStoredToken();

        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, [fetchCurrentUser]);

  // Register a new account.
  const register = async ({
    full_name,
    username,
    email,
    password,
  }) => {
    return apiRequest("/api/v1/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name,
        username,
        email,
        password,
      }),
    });
  };

  // Check whether a username is available.
  const checkUsernameAvailability = useCallback(
    async (username) => {
      const normalizedUsername = username.trim();

      if (!normalizedUsername) {
        throw new Error("Please enter a username.");
      }

      return apiRequest(
        `/api/v1/auth/username-availability?username=${encodeURIComponent(normalizedUsername)}`,
        {
          method: "GET",
        }
      );
    },
    []
  );

  // Login using email and password.
  const login = async ({
    email,
    password,
    rememberMe = false,
  }) => {
    const result = await apiRequest("/api/v1/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const accessToken = result.access_token;

    if (!accessToken) {
      throw new Error("The server did not return an access token.");
    }

    const profile = await fetchCurrentUser(accessToken);

    clearStoredToken();

    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, accessToken);
    } else {
      sessionStorage.setItem(TOKEN_KEY, accessToken);
    }

    setToken(accessToken);
    setUser(profile);

    return profile;
  };

  const value = {
    user,
    token,
    authLoading,
    isAuthenticated: Boolean(user && token),
    register,
    login,
    logout,
    checkUsernameAvailability,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
