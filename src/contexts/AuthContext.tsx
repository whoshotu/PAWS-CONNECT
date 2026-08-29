import { createContext, useContext, useEffect, useState } from 'react';

// Using a generic User type instead of Supabase's
export interface User {
  id: string;
  email?: string;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string;
  location: string;
  privacy_settings?: {
    profile_visibility: string;
    location_sharing: boolean;
    show_pets: boolean;
  };
  email_verified?: boolean;
}

interface AuthContextType {
  session: any | null; // JWT string
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  hasConsent: boolean;
  checkConsent: () => Promise<boolean>;
  signUp: (email: string, password: string, username: string, displayName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: Error | null }>;
  updateProfileContext: (updatedProfile: Profile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Adjust API path as needed for your Altervista setup
const API_URL = import.meta.env.VITE_API_URL || '/api';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasConsent] = useState(true); // Simplified for PHP backend

  useEffect(() => {
    // On load, check if token exists
    const token = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('auth_user');

    if (token && storedUser) {
      setSession(token);
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      loadProfile(token);
    } else {
      setLoading(false);
    }
  }, []);

  const loadProfile = async (token: string) => {
    try {
      const res = await fetch(`${API_URL}/auth.php?action=me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Failed to load profile');
      const data = await res.json();
      setProfile(data.user);
    } catch (error) {
      console.error('Error loading profile:', error);
      // If profile fails, token might be invalid
      signOut();
    } finally {
      setLoading(false);
    }
  };

  const checkConsent = async (): Promise<boolean> => {
    // Simplified: always return true for this rewrite unless a specific PHP endpoint is built
    return true;
  };

  const signUp = async (email: string, password: string, username: string, displayName: string) => {
    try {
      const res = await fetch(`${API_URL}/auth.php?action=register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username, display_name: displayName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      setSession(data.token);
      setUser(data.user);
      await loadProfile(data.token);
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API_URL}/auth.php?action=login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      setSession(data.token);
      setUser(data.user);
      await loadProfile(data.token);
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  const resetPassword = async (_email: string) => {
    // Need PHP implementation for password reset via email
    console.warn("Password reset not yet implemented on PHP backend");
    return { error: new Error("Not implemented") };
  };

  const updatePassword = async (_newPassword: string) => {
     // Need PHP implementation for update password
     console.warn("Password update not yet implemented on PHP backend");
     return { error: new Error("Not implemented") };
  };

  const value = {
    session,
    user,
    profile,
    loading,
    hasConsent,
    checkConsent,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    updateProfileContext: (p: Profile) => setProfile(p),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
