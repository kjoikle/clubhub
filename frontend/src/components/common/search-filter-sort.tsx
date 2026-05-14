/**
 * SearchFilterSort - A reusable component for search, filter, and sort functionality.
 *
 * Features:
 * - Search input with debounced query
 * - Multi-select filter options
 * - Sort dropdown with ascending/descending options
 *
 * Usage:
 * ```tsx
 * <SearchFilterSort
 *   searchPlaceholder="Search events..."
 *   searchValue={searchQuery}
 *   onSearchChange={setSearchQuery}
 *   filterOptions={[
 *     { value: "meeting", label: "Meeting" },
 *     { value: "social", label: "Social" },
 *   ]}
 *   selectedFilters={selectedFilters}
 *   onFilterChange={setSelectedFilters}
 *   sortOptions={[
 *     { value: "date", label: "Date" },
 *     { value: "name", label: "Name" },
 *   ]}
 *   sortValue={sortBy}
 *   onSortChange={setSortBy}
 *   sortDirection={sortDirection}
 *   onSortDirectionChange={setSortDirection}
 * />
 * ```
 */
"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Search, Filter, ArrowUpDown, ArrowUp, ArrowDown, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface FilterOption {
  value: string;
  label: string;
}

export interface SortOption {
  value: string;
  label: string;
}

export type SortDirection = "asc" | "desc";

export interface SearchFilterSortProps {
  // Search props
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;

  // Filter props (optional)
  filterOptions?: FilterOption[];
  selectedFilters?: string[];
  onFilterChange?: (filters: string[]) => void;
  filterLabel?: string;

  // Sort props (optional)
  sortOptions?: SortOption[];
  sortValue?: string;
  onSortChange?: (value: string) => void;
  sortDirection?: SortDirection;
  onSortDirectionChange?: (direction: SortDirection) => void;

  // Layout props
  className?: string;
}

export function SearchFilterSort({
  searchPlaceholder = "Search...",
  searchValue,
  onSearchChange,
  filterOptions,
  selectedFilters = [],
  onFilterChange,
  filterLabel = "Filter",
  sortOptions,
  sortValue,
  onSortChange,
  sortDirection = "asc",
  onSortDirectionChange,
  className = "",
}: SearchFilterSortProps) {
  const hasFilters = filterOptions && filterOptions.length > 0 && onFilterChange;
  const hasSort = sortOptions && sortOptions.length > 0 && onSortChange;

  const toggleFilter = (value: string) => {
    if (!onFilterChange) return;
    
    if (selectedFilters.includes(value)) {
      onFilterChange(selectedFilters.filter((f) => f !== value));
    } else {
      onFilterChange([...selectedFilters, value]);
    }
  };

  const clearFilters = () => {
    if (onFilterChange) {
      onFilterChange([]);
    }
  };

  const toggleSortDirection = () => {
    if (onSortDirectionChange) {
      onSortDirectionChange(sortDirection === "asc" ? "desc" : "asc");
    }
  };

  const currentSortLabel = sortOptions?.find((o) => o.value === sortValue)?.label;

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Main controls row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-10"
          />
          {searchValue && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Dropdown */}
        {hasFilters && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                {filterLabel}
                {selectedFilters.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full bg-black text-white text-xs"
                  >
                    {selectedFilters.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuLabel>Filter by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {filterOptions.map((option) => (
                <DropdownMenuCheckboxItem
                  key={option.value}
                  checked={selectedFilters.includes(option.value)}
                  onCheckedChange={() => toggleFilter(option.value)}
                >
                  {option.label}
                </DropdownMenuCheckboxItem>
              ))}
              {selectedFilters.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <button
                    onClick={clearFilters}
                    className="w-full text-left px-2 py-1.5 text-sm text-red-600 hover:bg-gray-100 rounded-sm"
                  >
                    Clear all
                  </button>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Sort Dropdown */}
        {hasSort && (
          <div className="flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <ArrowUpDown className="h-4 w-4" />
                  {currentSortLabel || "Sort"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {sortOptions.map((option) => (
                  <DropdownMenuCheckboxItem
                    key={option.value}
                    checked={sortValue === option.value}
                    onCheckedChange={() => onSortChange(option.value)}
                  >
                    {option.label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Sort direction toggle */}
            {onSortDirectionChange && sortValue && (
              <Button
                variant="outline"
                size="icon"
                onClick={toggleSortDirection}
                title={sortDirection === "asc" ? "Ascending" : "Descending"}
              >
                {sortDirection === "asc" ? (
                  <ArrowUp className="h-4 w-4" />
                ) : (
                  <ArrowDown className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Active filters display */}
      {hasFilters && selectedFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">Active filters:</span>
          {selectedFilters.map((filter) => {
            const option = filterOptions.find((o) => o.value === filter);
            return (
              <Badge
                key={filter}
                variant="secondary"
                className="flex items-center gap-1 bg-gray-100 text-gray-800 hover:bg-gray-200 cursor-pointer"
                onClick={() => toggleFilter(filter)}
              >
                {option?.label || filter}
                <X className="h-3 w-3" />
              </Badge>
            );
          })}
          <button
            onClick={clearFilters}
            className="text-sm text-red-600 hover:text-red-800 underline"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Utility functions for filtering and sorting data
// ============================================================================

/**
 * Generic search function that searches across specified fields
 */
export function searchItems<T>(
  items: T[],
  searchQuery: string,
  searchFields: (keyof T)[]
): T[] {
  if (!searchQuery.trim()) return items;
  
  const query = searchQuery.toLowerCase().trim();
  
  return items.filter((item) =>
    searchFields.some((field) => {
      const value = item[field];
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(query);
    })
  );
}

/**
 * Generic filter function that filters by specified field values
 */
export function filterItems<T>(
  items: T[],
  selectedFilters: string[],
  filterField: keyof T
): T[] {
  if (selectedFilters.length === 0) return items;
  
  return items.filter((item) => {
    const value = item[filterField];
    
    // Handle array values (e.g., tags)
    if (Array.isArray(value)) {
      return value.some((v) => selectedFilters.includes(String(v)));
    }
    
    // Handle comma-separated strings
    if (typeof value === "string" && value.includes(",")) {
      const values = value.split(",").map((v) => v.trim().toLowerCase());
      return values.some((v) => selectedFilters.includes(v));
    }
    
    // Handle single values
    return selectedFilters.includes(String(value));
  });
}

/**
 * Generic sort function
 */
export function sortItems<T>(
  items: T[],
  sortField: keyof T,
  sortDirection: SortDirection
): T[] {
  return [...items].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    // Handle null/undefined values
    if (aValue === null || aValue === undefined) return sortDirection === "asc" ? 1 : -1;
    if (bValue === null || bValue === undefined) return sortDirection === "asc" ? -1 : 1;
    
    // Handle dates
    if (typeof aValue === "string" && typeof bValue === "string") {
      const aDate = new Date(aValue);
      const bDate = new Date(bValue);
      
      if (!isNaN(aDate.getTime()) && !isNaN(bDate.getTime())) {
        return sortDirection === "asc"
          ? aDate.getTime() - bDate.getTime()
          : bDate.getTime() - aDate.getTime();
      }
    }
    
    // Handle numbers
    if (typeof aValue === "number" && typeof bValue === "number") {
      return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
    }
    
    // Handle strings
    const aStr = String(aValue).toLowerCase();
    const bStr = String(bValue).toLowerCase();
    
    return sortDirection === "asc"
      ? aStr.localeCompare(bStr)
      : bStr.localeCompare(aStr);
  });
}

/**
 * Combined function to search, filter, and sort items in one call
 */
export function processItems<T>({
  items,
  searchQuery = "",
  searchFields = [],
  selectedFilters = [],
  filterField,
  sortField,
  sortDirection = "asc",
}: {
  items: T[];
  searchQuery?: string;
  searchFields?: (keyof T)[];
  selectedFilters?: string[];
  filterField?: keyof T;
  sortField?: keyof T;
  sortDirection?: SortDirection;
}): T[] {
  let result = [...items];
  
  // Apply search
  if (searchQuery && searchFields.length > 0) {
    result = searchItems(result, searchQuery, searchFields);
  }
  
  // Apply filter
  if (selectedFilters.length > 0 && filterField) {
    result = filterItems(result, selectedFilters, filterField);
  }
  
  // Apply sort
  if (sortField) {
    result = sortItems(result, sortField, sortDirection);
  }
  
  return result;
}

export default SearchFilterSort;
