"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Club } from "@/types/club";
import { useState, useEffect } from "react";
import ClubSettingsDialog from "@/components/clubs/club-settings-dialog";

export default function Navbar() {
  const pathname = usePathname(); // current path, e.g. "/clubs/123/events"

  // Only show the club links when the path contains a club id like /clubs/<id>
  const match = pathname?.match(/^\/clubs\/(\d+)/);
  const clubBase = match ? match[0] : null; // "/clubs/123" or null
  const clubId = match?.[1]; // "123" or undefined

  const [club, setClub] = useState<Club | null>(null);

  useEffect(() => {
    if (clubId) {
      // Fetch club data when the component mounts or clubId changes
      const fetchClub = async () => {
        try {
          const response = await fetch(`/api/clubs/${clubId}`);
          const data = await response.json();
          if (response.ok) {
            setClub(data);
          }
        } catch (err) {
          console.error("Error fetching club data:", err);
        }
      };
      fetchClub();
    }
  }, [clubId]);

  return (
    <nav className="w-full fixed top-0 flex justify-center border-b h-16 bg-white dark:bg-black">
      <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
        <div className="flex gap-5 items-center font-semibold">
          <Link href="/">ClubHub</Link>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
          </div>
        </div>
        {clubBase && (
          <div className="flex items-center gap-2 ml-auto">
            <Link
              href={`${clubBase}`}
              className="px-4 py-2 bg-white text-gray-900 border border-gray-200 rounded hover:bg-gray-50"
            >
              Club Dashboard
            </Link>
            <Link
              href={`${clubBase}/analytics`}
              className="px-4 py-2 bg-white text-gray-900 border border-gray-200 rounded hover:bg-gray-50"
            >
              Analytics
            </Link>
            <Link
              href={`${clubBase}/events`}
              className="px-4 py-2 bg-white text-gray-900 border border-gray-200 rounded hover:bg-gray-50"
            >
              Events
            </Link>
            <Link
              href={`${clubBase}/resources`}
              className="px-4 py-2 bg-white text-gray-900 border border-gray-200 rounded hover:bg-gray-50"
            >
              Resources
            </Link>
            {club && (
              <ClubSettingsDialog 
                club={club}
                onSuccess={() => {
                  // Refetch club data after settings are updated
                  const fetchClub = async () => {
                    try {
                      const response = await fetch(`/api/clubs/${clubId}`);
                      const data = await response.json();
                      if (response.ok) {
                        setClub(data);
                      }
                    } catch (err) {
                      console.error("Error fetching club data:", err);
                    }
                  };
                  fetchClub();
                }}
              />
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
