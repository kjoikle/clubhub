"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EventCard } from "@/components/events/event-card";
import { CreateEventDialog } from "@/components/events/create-event-dialog";
import { Calendar } from "lucide-react";
import { Event, EVENT_TAGS } from "@/types/events";
import LoadingSection from "@/components/common/loading-section";
import ErrorSection from "@/components/common/error-section";
import {
  SearchFilterSort,
  processItems,
  SortDirection,
} from "@/components/common/search-filter-sort";

export default function EventsPage() {
  const params = useParams();
  const club_id = params.club_id as string;
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search, filter, and sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("timestamp");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Filter options from EVENT_TAGS
  const filterOptions = EVENT_TAGS.map((tag) => ({
    value: tag.value,
    label: tag.label,
  }));

  // Sort options
  const sortOptions = [
    { value: "timestamp", label: "Date" },
    { value: "title", label: "Title" },
    { value: "location", label: "Location" },
  ];

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/clubs/${club_id}/events`);

        if (!response.ok) {
          throw new Error("Failed to fetch events");
        }

        const data = await response.json();
        console.log(data)
        setEvents(data || []);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError("Failed to load events. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [club_id]);

  const handleCreateEvent = async (
    newEvent: Omit<Event, "id" | "created_at">
  ) => {
    try {
      const response = await fetch(`/api/clubs/${club_id}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newEvent),
      });

      if (!response.ok) {
        throw new Error("Failed to create event");
      }

      const data = await response.json();
      const createdEvent: Event = {
        ...data.event,
        isPast: new Date(data.event.date) < new Date(),
      };

      setEvents((prev) => [...prev, createdEvent]);
    } catch (err) {
      console.error("Error creating event:", err);
      alert("Failed to create event. Please try again.");
    }
  };

  const handleUpdateEvent = async (
    eventId: string,
    updatedEvent: Partial<Event>
  ) => {
    try {
      const response = await fetch(`/api/clubs/${club_id}/events/${eventId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedEvent),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Update error:", errorData);
        throw new Error(errorData.error || "Failed to update event");
      }

      const { event: updatedEventData } = await response.json();

      // Ensure tags are properly formatted as an array
      const updated: Event = {
        ...updatedEventData,
        tags: Array.isArray(updatedEventData.tags)
          ? updatedEventData.tags
          : (updatedEventData.tags || "").split(",").filter(Boolean),
        isPast: new Date(updatedEventData.date) < new Date(),
      };

      // Update the events state with the new data

      setEvents((prev) =>
        prev.map((event) =>
          event.id === eventId ? { ...event, ...updated } : event
        )
      );
    } catch (err) {
      console.error("Error updating event:", err);
      alert("Failed to update event. Please try again.");
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Split events into upcoming and past, then apply search/filter/sort
  const upcomingEvents = useMemo(() => {
    const upcoming = events.filter(
      (event) => new Date(event.timestamp) >= today
    );
    return processItems({
      items: upcoming,
      searchQuery,
      searchFields: ["title", "description", "location"],
      selectedFilters,
      filterField: "tags",
      sortField: sortBy as keyof Event,
      sortDirection,
    });
  }, [events, searchQuery, selectedFilters, sortBy, sortDirection]);

  const pastEvents = useMemo(() => {
    const past = events.filter((event) => new Date(event.timestamp) < today);
    return processItems({
      items: past,
      searchQuery,
      searchFields: ["title", "description", "location"],
      selectedFilters,
      filterField: "tags",
      sortField: sortBy as keyof Event,
      sortDirection: sortBy === "timestamp" ? "desc" : sortDirection, // Past events default to newest first
    });
  }, [events, searchQuery, selectedFilters, sortBy, sortDirection]);

  // Get total counts (before filtering) for tab display
  const totalUpcoming = events.filter(
    (event) => new Date(event.timestamp) >= today
  ).length;
  const totalPast = events.filter(
    (event) => new Date(event.timestamp) < today
  ).length;

  // Loading state
  if (loading) {
    return <LoadingSection loadingItem="events" />;
  }

  // Error state
  if (error) {
    return (
      <ErrorSection
        error={error}
        section_name="Events"
        image_component={
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        }
      />
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-25">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <Calendar className="h-8 w-8" />
              Events
            </h1>
            <p className="mt-2 text-gray-600">
              Manage and view all club events
            </p>
          </div>
          <CreateEventDialog onCreateEvent={handleCreateEvent} />
        </div>

        {/* Search, Filter, Sort */}
        <SearchFilterSort
          searchPlaceholder="Search events by title, description, or location..."
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          filterOptions={filterOptions}
          selectedFilters={selectedFilters}
          onFilterChange={setSelectedFilters}
          filterLabel="Event Type"
          sortOptions={sortOptions}
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortDirection={sortDirection}
          onSortDirectionChange={setSortDirection}
          className="mb-6"
        />

        {/* Tabs */}
        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger
              value="upcoming"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Upcoming ({upcomingEvents.length}
              {upcomingEvents.length !== totalUpcoming &&
                ` of ${totalUpcoming}`}
              )
            </TabsTrigger>
            <TabsTrigger
              value="past"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Past ({pastEvents.length}
              {pastEvents.length !== totalPast && ` of ${totalPast}`})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-6">
            {upcomingEvents.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  {totalUpcoming === 0
                    ? "No upcoming events"
                    : "No matching events"}
                </h3>
                <p className="mt-2 text-gray-600">
                  {totalUpcoming === 0
                    ? "Create your first event to get started!"
                    : "Try adjusting your search or filters."}
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onUpdateEvent={handleUpdateEvent}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="past" className="mt-6">
            {pastEvents.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  {totalPast === 0 ? "No past events" : "No matching events"}
                </h3>
                <p className="mt-2 text-gray-600">
                  {totalPast === 0
                    ? "Past events will appear here once they've occurred."
                    : "Try adjusting your search or filters."}
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {pastEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onUpdateEvent={handleUpdateEvent}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
