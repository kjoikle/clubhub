import { render, screen, fireEvent } from "@testing-library/react";
import { EventTagSelector } from "../event-tag-selector";
import { EVENT_TAGS, type EventTag } from "@/types/events";
import '@testing-library/jest-dom';

describe("EventTagSelector", () => {
  const mockOnTagToggle = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders all event tags with correct labels", () => {
    render(
      <EventTagSelector
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    EVENT_TAGS.forEach(tag => {
      expect(screen.getByText(tag.label)).toBeInTheDocument();
    });
  });

  it("calls onTagToggle when a tag is clicked", () => {
    render(
      <EventTagSelector
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    const firstTag = screen.getByText(EVENT_TAGS[0].label);
    fireEvent.click(firstTag);
    expect(mockOnTagToggle).toHaveBeenCalledWith(EVENT_TAGS[0].value);
  });

  it("applies correct styles for selected and unselected tags", () => {
    const selectedTag = EVENT_TAGS[0].value; // likely "meeting"
    render(
      <EventTagSelector
        selectedTags={[selectedTag]}
        onTagToggle={mockOnTagToggle}
      />
    );
  
    const selectedElement = screen.getByText(EVENT_TAGS[0].label);
    
    // meeting → variant = "secondary"
    expect(selectedElement).toHaveClass("bg-gray-200", "text-gray-900");
    expect(selectedElement).toHaveClass("hover:bg-gray-300");
  
    const unselectedElement = screen.getByText(EVENT_TAGS[1].label);
    expect(unselectedElement).toHaveClass(
      "bg-gray-100",
      "text-gray-800",
      "border",
      "border-gray-300"
    );
    expect(unselectedElement).toHaveClass("hover:bg-gray-200");
  });  

  it("applies custom className when provided", () => {
    const customClass = "custom-class";
    render(
      <EventTagSelector
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
        className={customClass}
      />
    );

    const container = screen.getByText("Tags").parentElement;
    expect(container).toHaveClass(customClass);
  });

  it("renders with all tags unselected when selectedTags is empty", () => {
    render(
      <EventTagSelector
        selectedTags={[]}
        onTagToggle={mockOnTagToggle}
      />
    );

    EVENT_TAGS.forEach(tag => {
      const element = screen.getByText(tag.label);
      expect(element).toHaveClass("bg-gray-100", "text-gray-800", "border");
    });
  });

  it('applies destructive variant for fundraiser tag when selected', () => {
    render(
      <EventTagSelector
        selectedTags={['fundraiser']}
        onTagToggle={mockOnTagToggle}
      />
    );

    const fundraiserTag = screen.getByText('Fundraiser');
    expect(fundraiserTag).toHaveClass('bg-red-600', 'text-white', 'hover:bg-red-700');
  });

  it('toggles multiple tags', () => {
    render(
      <EventTagSelector
        selectedTags={['meeting', 'social']}
        onTagToggle={mockOnTagToggle}
      />
    );

    // Both tags should be in selected state
    const meetingTag = screen.getByText('Meeting');
    const socialTag = screen.getByText('Social');

    expect(meetingTag).toHaveClass('bg-gray-200', 'text-gray-900');
    expect(socialTag).toHaveClass('bg-black', 'text-white');

    // Click to toggle social off
    fireEvent.click(socialTag);
    expect(mockOnTagToggle).toHaveBeenCalledWith('social');
  });
});