"use client";

import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUser } from "@/context/UserContext";
import SettingsDialouge from "@/components/auth/settings-dialouge";
import { LogoutButton } from "@/components/auth/logout-button";
import { Button } from "@/components/ui/button";

const ProfileButton = () => {
  const { user } = useUser();

  if (!user) return null;

  const initials = (user.displayName || user.email || "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Open profile menu"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-800 text-sm font-medium text-gray-800 dark:text-gray-100"
        >
          {initials || "U"}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-36 py-1" align="center">
        <DropdownMenuItem className="p-0">
          {/* Prevent dropdown from closing when opening the dialog */}
          <div
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full flex justify-center items-center"
          >
            <SettingsDialouge
              trigger={
                <Button
                  variant="ghost"
                  className="w-full flex justify-center items-center text-sm"
                >
                  User Settings
                </Button>
              }
            />
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem className="p-0">
          <div className="w-full px-3 py-2 flex justify-center">
            <LogoutButton />
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ProfileButton;
