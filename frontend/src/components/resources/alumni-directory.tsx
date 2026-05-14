/**
 * AlumniDirectory component
 * Displays a directory of alumni for a club, with options to create, edit, and delete alumni.
 * Uses React Query for data fetching and mutation.
 * Handles loading, error, and empty states.
 */
"use client";

import React, { useState, useMemo } from "react";
import { AlumniCard } from "./alumni-card";
import { Alum, alumFields } from "@/types/resources";
import { useParams } from "next/navigation";
import LoadingSection from "../common/loading-section";
import { Contact } from "lucide-react";
import ErrorSection from "../common/error-section";
import { EditDialog } from "../common/edit-dialog";
import { Button } from "../ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  SearchFilterSort,
  processItems,
  SortDirection,
} from "../common/search-filter-sort";

/**
 * Fetches alumni for a given club from the API.
 * @param club_id - The club ID
 */
export const fetchAlumni = async (club_id: string) => {
  const res = await fetch(`/api/clubs/${club_id}/resources/alumni`);
  if (!res.ok) throw new Error("Failed to fetch alumni");
  return res.json();
};

/**
 * Creates a new alum for a club via the API.
 * @param club_id - The club ID
 * @param newAlum - The alum data
 */
export const createAlum = async ({
  club_id,
  newAlum,
}: {
  club_id: string;
  newAlum: Alum;
}) => {
  const res = await fetch(`/api/clubs/${club_id}/resources/alumni/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newAlum),
  });
  if (!res.ok) throw new Error("Failed to create alum");
  return res.json();
};

/**
 * Updates an existing alum for a club via the API.
 * @param club_id - The club ID
 * @param updatedAlum - The updated alum data
 */
export const updateAlum = async ({
  club_id,
  updatedAlum,
}: {
  club_id: string;
  updatedAlum: Alum;
}) => {
  const response = await fetch(
    `/api/clubs/${club_id}/resources/alumni/${updatedAlum.id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedAlum),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update alumni");
  }
  return response.json();
};

/**
 * Deletes an alum for a club via the API.
 * @param club_id - The club ID
 * @param alum_id - The alum ID
 */
export const deleteAlum = async ({
  club_id,
  alum_id,
}: {
  club_id: string;
  alum_id: string;
}) => {
  const response = await fetch(
    `/api/clubs/${club_id}/resources/alumni/${alum_id}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to delete alumni");
  }

  return response.json();
};

/**
 * AlumniDirectory React component
 * Renders the alumni directory UI, including alumni cards and create dialog.
 */
const AlumniDirectory = () => {
  const [createAlumDialogOpen, setCreateAlumDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const params = useParams();
  const club_id = params.club_id as string;

  // Search, filter, and sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Sort options for alumni
  const sortOptions = [
    { value: "name", label: "Name" },
    { value: "graduation_year", label: "Graduation Year" },
    { value: "current_company", label: "Company" },
    { value: "major", label: "Major" },
  ];

  const alumniQueryKey = ["alumni", club_id];

  const {
    data: alumni = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: alumniQueryKey,
    queryFn: () => fetchAlumni(club_id),
  });

  const createAlumMutation = useMutation({
    mutationFn: (newAlum: Alum) => createAlum({ club_id, newAlum }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alumniQueryKey });
    },
  });

  const updateAlumMutation = useMutation({
    mutationFn: (updatedAlum: Alum) => updateAlum({ club_id, updatedAlum }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: alumniQueryKey }),
  });

  const deleteAlumMutation = useMutation({
    mutationFn: (alum_id: string) => deleteAlum({ club_id, alum_id }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: alumniQueryKey }),
  });

  // Process alumni with search, filter, and sort
  const processedAlumni = useMemo(() => {
    return processItems({
      items: alumni,
      searchQuery,
      searchFields: ["name", "email", "current_company", "current_position", "major", "location"],
      selectedFilters,
      filterField: "major",
      sortField: sortBy as keyof Alum,
      sortDirection,
    });
  }, [alumni, searchQuery, selectedFilters, sortBy, sortDirection]);

  // Get unique majors for filter options
  const filterOptions = useMemo(() => {
    const majors = new Set<string>();
    alumni.forEach((alum: Alum) => {
      if (alum.major) majors.add(alum.major);
    });
    return Array.from(majors)
      .sort()
      .map((major) => ({ value: major, label: major }));
  }, [alumni]);

  // Loading state
  if (isLoading) {
    return <LoadingSection loadingItem="alumni" />;
  }

  // Error state
  if (error) {
    return (
      <ErrorSection
        error={error.message || "Failed to load alumni."}
        section_name="Alumni"
        image_component={
          <Contact className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        }
      />
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold">Alumni Directory</h2>
        <Button
          onClick={() => setCreateAlumDialogOpen(true)}
          className="text-xs px-3 py-1 rounded shadow-sm h-7 min-w-[80px] focus:ring-2 focus:ring-black"
        >
          Create Alum
        </Button>
      </div>

      {/* Search, Filter, Sort */}
      <SearchFilterSort
        searchPlaceholder="Search alumni by name, email, company, position..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        filterOptions={filterOptions}
        selectedFilters={selectedFilters}
        onFilterChange={setSelectedFilters}
        filterLabel="Major"
        sortOptions={sortOptions}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortDirection={sortDirection}
        onSortDirectionChange={setSortDirection}
        className="mb-4"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-2">
        {processedAlumni && processedAlumni.length > 0 ? (
          processedAlumni.map((alum: Alum) => (
            <AlumniCard
              key={alum.id}
              alum={alum}
              updateAlumMutation={updateAlumMutation}
              deleteAlumMutation={deleteAlumMutation}
            />
          ))
        ) : (
          <p className="col-span-full text-gray-500">
            {alumni.length === 0
              ? "No alumni found."
              : "No alumni match your search criteria."}
          </p>
        )}
        <EditDialog
          open={createAlumDialogOpen}
          onOpenChange={setCreateAlumDialogOpen}
          fields={alumFields}
          initialData={null}
          mutation={createAlumMutation}
          title="Create Alum"
          description="Enter the alum details below."
        />
      </div>
    </div>
  );
};

export default AlumniDirectory;
