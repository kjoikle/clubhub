"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@/types/user";

interface UserContextType {
  user: User | null;
  refetchUser: () => Promise<void>;
  logOutUser: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

/**
 * UserContext
 *
 * This file provides a React Context for managing and accessing the current user's authentication and profile information
 * throughout the frontend application. It fetches the user's Supabase auth info upon login or app load, stores it in context,
 * and provides a convenient hook and refetch function for accessing and updating user data.
 *
 * Usage:
 *
 * 1. Wrap your app with <UserProvider> in src/app/layout.tsx or _app.tsx:
 *
 *    import { UserProvider } from "@/context/UserContext";
 *    // ...
 *    <UserProvider>
 *      {children}
 *    </UserProvider>
 *
 * 2. Access user info in any component using the useUser hook:
 *
 *    import { useUser } from "@/context/UserContext";
 *    const { user, refetchUser } = useUser();
 *    // user.id, user.email, user.displayName, etc.
 *
 * 3. To refresh user info (e.g., after profile update), call refetchUser():
 *
 *    await refetchUser();
 *
 * Features:
 * - Centralizes user state for the entire app
 * - Avoids repeated fetches for user info
 * - Makes user info and refetch function available via a custom hook
 * - Easy to extend with more user fields or profile data
 *
 */
export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  const fetchUser = async () => {
    try {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (authUser) {
        const { data: userData } = await supabase
          .from("users")
          .select("id, display_name, email")
          .eq("id", authUser.id)
          .single();

        setUser({
          id: authUser.id,
          email: authUser.email || userData?.email || "",
          displayName: userData?.display_name || "",
        });
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      setUser(null);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const logOutUser = () => {
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, refetchUser: fetchUser, logOutUser }}>
      {children}
    </UserContext.Provider>
  );
};
