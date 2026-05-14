/**
 * ErrorSection - Displays an error message and optional image for a given section.
 *
 * Props:
 * - error: (string) Error message to display.
 * - section_name: (string) Name of the section where the error occurred.
 * - image_component: (ReactNode) Optional image or icon to display above the error.
 *
 * Usage:
 * Use to show a full-page error state when data or resources fail to load.
 */
import React from "react";

/**
 * Props for ErrorSection
 */
interface ErrorSectionProps {
  error?: string;
  section_name?: string;
  image_component?: React.ReactNode;
}

/**
 * ErrorSection Component
 * Renders a centered error message and optional image for a section.
 */
const ErrorSection = ({
  error,
  section_name,
  image_component,
}: ErrorSectionProps) => {
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-25 flex items-center justify-center">
        <div className="text-center">
          {image_component}
          <h3 className="text-lg font-medium mb-2">
            Error Loading {section_name}
          </h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    </div>
  );
};

export default ErrorSection;
