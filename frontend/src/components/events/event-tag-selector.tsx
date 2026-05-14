"use client";

import { EVENT_TAGS, type EventTag } from "@/types/events";

export function getTagVariant(tag: EventTag, selectedTags: EventTag[]) {
  if (!selectedTags.includes(tag)) return "outline";

  // Return different variants based on tag type when selected
  switch (tag) {
    case "meeting":
      return "secondary";
    case "social":
      return "default";
    case "workshop":
      return "outline";
    case "fundraiser":
      return "destructive";
    default:
      return "secondary";
  }
}

interface EventTagSelectorProps {
  selectedTags: EventTag[];
  onTagToggle: (tag: EventTag) => void;
  className?: string;
}

export function EventTagSelector({
  selectedTags,
  onTagToggle,
  className,
}: EventTagSelectorProps) {
  return (
    <div className={className}>
      <div className="text-sm font-medium mb-2 text-gray-900">Tags</div>
      <div className="flex flex-wrap gap-2">
        {EVENT_TAGS.map((tag) => {
          const variant = getTagVariant(tag.value, selectedTags);

          const classNameVariant =
            variant === "outline"
              ? "bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-300"
              : variant === "secondary"
              ? "bg-gray-200 text-gray-900 hover:bg-gray-300"
              : variant === "default"
              ? "bg-black text-white hover:bg-gray-800"
              : "bg-red-600 text-white hover:bg-red-700"; // destructive

          return (
            <button
              key={tag.value}
              type="button"
              onClick={() => onTagToggle(tag.value)}
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium transition-colors ${classNameVariant}`}
            >
              {tag.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
