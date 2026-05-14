/**
 * useSearchFilterSort - A custom hook for managing search, filter, and sort state.
 *
 * This hook provides a convenient way to manage all the state needed for
 * the SearchFilterSort component and apply transformations to data.
 *
 * Usage:
 * ```tsx
 * const {
 *   searchQuery, setSearchQuery,
 *   selectedFilters, setSelectedFilters,
 *   sortBy, setSortBy,
 *   sortDirection, setSortDirection,
 *   processedItems,
 *   resetAll,
 * } = useSearchFilterSort({
 *   items: events,
 *   searchFields: ["name", "description", "location"],
 *   filterField: "tags",
 *   defaultSortField: "date",
 *   defaultSortDirection: "desc",
 * });
 * ```
 */
"use client";

import { useState, useMemo, useCallback } from "react";
import { processItems, SortDirection } from "@/components/common/search-filter-sort";

export interface UseSearchFilterSortOptions<T> {
  items: T[];
  searchFields: (keyof T)[];
  filterField?: keyof T;
  defaultSortField?: keyof T;
  defaultSortDirection?: SortDirection;
  defaultSearchQuery?: string;
  defaultFilters?: string[];
}

export interface UseSearchFilterSortReturn<T> {
  // State values
  searchQuery: string;
  selectedFilters: string[];
  sortBy: keyof T | undefined;
  sortDirection: SortDirection;

  // State setters
  setSearchQuery: (query: string) => void;
  setSelectedFilters: (filters: string[]) => void;
  setSortBy: (field: keyof T | undefined) => void;
  setSortDirection: (direction: SortDirection) => void;

  // Processed items
  processedItems: T[];

  // Helper functions
  resetAll: () => void;
  toggleFilter: (filter: string) => void;
  clearFilters: () => void;
  toggleSortDirection: () => void;

  // Stats
  totalCount: number;
  filteredCount: number;
}

export function useSearchFilterSort<T>({
  items,
  searchFields,
  filterField,
  defaultSortField,
  defaultSortDirection = "asc",
  defaultSearchQuery = "",
  defaultFilters = [],
}: UseSearchFilterSortOptions<T>): UseSearchFilterSortReturn<T> {
  const [searchQuery, setSearchQuery] = useState(defaultSearchQuery);
  const [selectedFilters, setSelectedFilters] = useState<string[]>(defaultFilters);
  const [sortBy, setSortBy] = useState<keyof T | undefined>(defaultSortField);
  const [sortDirection, setSortDirection] = useState<SortDirection>(defaultSortDirection);

  // Process items with current filters
  const processedItems = useMemo(() => {
    return processItems({
      items,
      searchQuery,
      searchFields,
      selectedFilters,
      filterField,
      sortField: sortBy,
      sortDirection,
    });
  }, [items, searchQuery, searchFields, selectedFilters, filterField, sortBy, sortDirection]);

  // Helper functions
  const resetAll = useCallback(() => {
    setSearchQuery(defaultSearchQuery);
    setSelectedFilters(defaultFilters);
    setSortBy(defaultSortField);
    setSortDirection(defaultSortDirection);
  }, [defaultSearchQuery, defaultFilters, defaultSortField, defaultSortDirection]);

  const toggleFilter = useCallback((filter: string) => {
    setSelectedFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter]
    );
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedFilters([]);
  }, []);

  const toggleSortDirection = useCallback(() => {
    setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
  }, []);

  return {
    // State values
    searchQuery,
    selectedFilters,
    sortBy,
    sortDirection,

    // State setters
    setSearchQuery,
    setSelectedFilters,
    setSortBy: setSortBy as (field: keyof T | undefined) => void,
    setSortDirection,

    // Processed items
    processedItems,

    // Helper functions
    resetAll,
    toggleFilter,
    clearFilters,
    toggleSortDirection,

    // Stats
    totalCount: items.length,
    filteredCount: processedItems.length,
  };
}

export default useSearchFilterSort;
