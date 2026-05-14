/**
 * LoadingSection - Displays a loading spinner and message for a given section or item.
 *
 * Props:
 * - loadingItem: (string) Optional name of the item/section being loaded. Defaults to empty string.
 *
 * Usage:
 * Use to show a full-page loading state while data or resources are being fetched.
 */
import { Loader2 } from "lucide-react";
import React from "react";

/**
 * LoadingSection Component
 * Renders a centered spinner and loading message for a section.
 */
const LoadingSection = ({ loadingItem = "" }) => {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-25 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading {loadingItem}...</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingSection;
