"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";

interface LogoutButtonProps {
  className?: string;
}

export function LogoutButton({ className }: LogoutButtonProps) {
  const router = useRouter();
  const { logOutUser } = useUser();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    logOutUser();
    router.push("/");

    router.refresh(); //update UI after logout
  };

  return (
    <Button className={className} onClick={logout}>
      Logout
    </Button>
  );
}
