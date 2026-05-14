/**
 * User Dashboard Page
 * Displays the user's clubs with options to join or create new clubs.
 * Uses React Query for data fetching and caching.
 * Handles loading, error, and empty states.
 */
"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/context/UserContext";
import { Club } from "@/types/club";
import { CreateClubDialog } from "@/components/clubs/create-club-dialog";
import { JoinClubDialog } from "@/components/clubs/join-club-dialog";
import LoadingSection from "@/components/common/loading-section";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

// ============================================================================
// API Functions
// ============================================================================

/**
 * Fetches the user's clubs from the API.
 */
const fetchUserClubs = async (): Promise<Club[]> => {
  const response = await fetch(`/api/users/me/clubs`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch clubs");
  }
  return data;
};

// ============================================================================
// Component
// ============================================================================

export default function Home() {
  const { user } = useUser();
  const queryClient = useQueryClient();

  const userDisplayName =
    user?.displayName !== "" ? user?.displayName + "'s" : "Your";

  // ============================================================================
  // React Query Hooks
  // ============================================================================

  // Fetch user's clubs
  const {
    data: clubs = [],
    isLoading,
    error,
  } = useQuery<Club[], Error>({
    queryKey: ["userClubs"],
    queryFn: fetchUserClubs,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // ============================================================================
  // Event Handlers
  // ============================================================================

  const handleClubChange = () => {
    // Invalidate and refetch clubs after creating or joining a club
    queryClient.invalidateQueries({ queryKey: ["userClubs"] });
  };

  // ============================================================================
  // Render Loading & Error States
  // ============================================================================

  if (error) {
    return (
      <div className="font-sans min-h-screen p-8 pb-20 sm:p-20">
        <main className="max-w-4xl mx-auto">
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        </main>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingSection loadingItem="User Dashboard" />;
  }

  // ============================================================================
  // Render Main Content
  // ============================================================================

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-start justify-items-start min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-start w-full">
        <div className="w-full max-w-4xl mx-auto text-left">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-4xl md:text-6xl font-bold text-left">
              {userDisplayName} Clubs
            </h1>
            <div className="flex gap-3">
              <JoinClubDialog onJoinSuccess={handleClubChange} />
              <CreateClubDialog onCreateSuccess={handleClubChange} />
            </div>
          </div>
          <hr className="border-gray-600 mb-8" />

          {/* Empty State */}
          {clubs.length === 0 ? (
            <p className="text-gray-400 text-lg text-left mb-6">
              You are not a member of any clubs yet.
            </p>
          ) : (
            /* Clubs Grid */
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "24px",
                maxWidth: "900px",
              }}
            >
              {clubs.map((club) => (
                <Link
                  key={club.id}
                  href={`/clubs/${club.id}/`}
                  style={{ aspectRatio: "1" }}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl shadow-md flex flex-col items-center justify-center text-center p-4"
                >
                  <div className="text-2xl font-bold">{club.name}</div>
                  {club.description && (
                    <div className="text-sm text-gray-600 mt-2">
                      {club.description}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
