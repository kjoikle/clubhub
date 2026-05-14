"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface MABButtonProps {
  /** The target URL when the button is clicked */
  href: string;
  /** Default text to show while loading */
  defaultText: string;
  /** Variant name for the button (variant_a, variant_b, variant_c) */
  testName?: string;
}

/**
 * Multi-Armed Bandit Test Button Component
 *
 * This button automatically:
 * 1. Fetches which variant to display from the MAB algorithm
 * 2. Renders the appropriate button style/text based on the variant
 * 3. Tracks clicks when the user clicks the button
 */
export function MABButton({
  href,
  defaultText,
  testName = "signup",
}: MABButtonProps) {
  const [variant, setVariant] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch the variant assignment on component mount
    const fetchVariant = async () => {
      try {
        const response = await fetch("/api/mab/variant");
        if (response.ok) {
          const data = await response.json();
          setVariant(data.variant);
        } else {
          console.error("Failed to fetch variant");
          // Fallback to variant_a if the API fails
          setVariant("variant_a");
        }
      } catch (error) {
        console.error("Error fetching variant:", error);
        // Fallback to variant_a if there's an error
        setVariant("variant_a");
      } finally {
        setIsLoading(false);
      }
    };

    fetchVariant();
  }, []);

  const handleClick = async () => {
    // Track the click event
    if (variant) {
      try {
        await fetch("/api/mab/track", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ variant }),
        });
      } catch (error) {
        console.error("Error tracking click:", error);
        // Don't prevent navigation even if tracking fails
      }
    }
  };

  // Show loading state with default text
  if (isLoading || !variant) {
    return (
      <Link
        href={href}
        className="w-full sm:w-auto px-8 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 shadow-sm"
      >
        {defaultText}
      </Link>
    );
  }

  // Render based on variant
  // Variant A: Original black button
  if (variant === "variant_a") {
    return (
      <Link
        href={href}
        onClick={handleClick}
        className="w-full sm:w-auto px-8 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 shadow-sm"
      >
        {defaultText}
      </Link>
    );
  }

  // Variant B: Blue button with different text
  if (variant === "variant_b") {
    return (
      <Link
        href={href}
        onClick={handleClick}
        className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200 shadow-sm"
      >
        {testName === "signup" ? "Get Started" : "Sign In"}
      </Link>
    );
  }

  // Variant C: Green button with different styling
  if (variant === "variant_c") {
    return (
      <Link
        href={href}
        onClick={handleClick}
        className="w-full sm:w-auto px-8 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all duration-200 shadow-md hover:shadow-lg"
      >
        {testName === "signup" ? "Join Now →" : "Login →"}
      </Link>
    );
  }

  // Fallback (should never reach here)
  return (
    <Link
      href={href}
      onClick={handleClick}
      className="w-full sm:w-auto px-8 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 shadow-sm"
    >
      {defaultText}
    </Link>
  );
}
