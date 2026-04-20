import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getCustomerToken, setCustomerToken, removeCustomerToken } from "../api/client";
import type { UserFromApi } from "../types/api";

const CUSTOMER_USER_KEY = "customer_user";
const PROFILE_PHOTO_PREFIX = "profile_photo_";

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
}

interface CustomerAuthState {
  token: string | null;
  user: CustomerUser | null;
  profilePhoto: string | null;
  isInitialized: boolean;
}

interface CustomerAuthContextValue extends CustomerAuthState {
  isCustomerLoggedIn: boolean;
  login: (token: string, user: UserFromApi) => void;
  logout: () => void;
  setProfilePhoto: (dataUrl: string | null) => void;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

function safeParseCustomer(raw: string): CustomerUser | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const o = parsed as Record<string, unknown>;
    const id = o.id;
    const name = o.name;
    const email = o.email;
    if (typeof id !== "string" || typeof name !== "string" || typeof email !== "string") return null;
    return { id, name, email };
  } catch {
    return null;
  }
}

function loadStored(): Pick<CustomerAuthState, "token" | "user" | "profilePhoto"> {
  const token = getCustomerToken();
  let user: CustomerUser | null = null;
  let profilePhoto: string | null = null;
  const raw = sessionStorage.getItem(CUSTOMER_USER_KEY);
  if (raw) {
    user = safeParseCustomer(raw);
    if (!user) sessionStorage.removeItem(CUSTOMER_USER_KEY);
    else if (user.id) {
      try {
        profilePhoto = localStorage.getItem(PROFILE_PHOTO_PREFIX + user.id);
      } catch { /* ignore */ }
    }
  }
  return { token, user, profilePhoto };
}

interface CustomerAuthProviderProps {
  children: ReactNode;
}

export function CustomerAuthProvider({ children }: CustomerAuthProviderProps) {
  const [state, setState] = useState<CustomerAuthState>({
    token: null,
    user: null,
    profilePhoto: null,
    isInitialized: false,
  });

  useEffect(() => {
    const loaded = loadStored();
    setState({ ...loaded, isInitialized: true });
  }, []);

  const setProfilePhoto = useCallback((dataUrl: string | null) => {
    setState((prev) => {
      const next = { ...prev, profilePhoto: dataUrl };
      if (prev.user?.id) {
        try {
          if (dataUrl) localStorage.setItem(PROFILE_PHOTO_PREFIX + prev.user!.id, dataUrl);
          else localStorage.removeItem(PROFILE_PHOTO_PREFIX + prev.user!.id);
        } catch { /* ignore */ }
      }
      return next;
    });
  }, []);

  const login = useCallback((token: string, user: UserFromApi) => {
    setCustomerToken(token);
    const u: CustomerUser = { id: user._id, name: user.name, email: user.email };
    try {
      sessionStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(u));
    } catch {
      // ignore
    }
    const photo = u.id ? (typeof localStorage !== "undefined" ? localStorage.getItem(PROFILE_PHOTO_PREFIX + u.id) : null) : null;
    setState({ token, user: u, profilePhoto: photo, isInitialized: true });
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, token: null, user: null, profilePhoto: null }));
    removeCustomerToken();
    sessionStorage.removeItem(CUSTOMER_USER_KEY);
    window.location.href = "/";
  }, []);

  const value = useMemo<CustomerAuthContextValue>(
    () => ({
      ...state,
      isCustomerLoggedIn: state.token != null,
      login,
      logout,
      setProfilePhoto,
    }),
    [state, login, logout, setProfilePhoto]
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth(): CustomerAuthContextValue {
  const ctx = useContext(CustomerAuthContext);
  if (ctx == null) {
    throw new Error("useCustomerAuth must be used within a CustomerAuthProvider");
  }
  return ctx;
}
