"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Event, EventTag } from "@/types/events";
import { EventTagSelector } from "./event-tag-selector";
import { useState, useEffect } from "react";
import {
  getDateFromTimestamp,
  getTimeFromTimestamp,
  createTimestamp,
  parseTagsString,
  joinTagsArray,
} from "@/lib/date-utils";

interface EditEventDialogProps {
  event: Event;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateEvent: (eventId: string, updatedEvent: Partial<Event>) => void;
}

export function EditEventDialog({
  event,
  open,
  onOpenChange,
  onUpdateEvent,
}: EditEventDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: event.title,
    description: event.description,
    date: getDateFromTimestamp(event.timestamp),
    time: getTimeFromTimestamp(event.timestamp),
    location: event.location,
    tags: parseTagsString(event.tags) as EventTag[],
    attendance: event.attendance || 0,
    budget: event.budget || 0,
    engagement: event.engagement || 0,
    comments: event.comments || "",
  });

  // Update form data when event changes
  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description,
        date: getDateFromTimestamp(event.timestamp),
        time: getTimeFromTimestamp(event.timestamp),
        location: event.location,
        tags: parseTagsString(event.tags) as EventTag[],
        attendance: event.attendance || 0,
        budget: event.budget || 0,
        engagement: event.engagement || 0,
        comments: event.comments || "",
      });
    }
  }, [event]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onUpdateEvent(event.id, {
        title: formData.title,
        description: formData.description,
        timestamp: createTimestamp(formData.date, formData.time),
        location: formData.location,
        tags: joinTagsArray(formData.tags),
        attendance: formData.attendance,
        budget: formData.budget,
        engagement: formData.engagement,
        comments: formData.comments,
      });
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to update event:", error);
      // Keep the dialog open on error so user can retry
    } finally {
      setIsLoading(false);
    }
  };

  const handleTagToggle = (tag: EventTag) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Edit Event</DialogTitle>
            <DialogDescription className="">
              Update the event details below.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold ">Basic Information</h3>

              <div className="grid gap-2">
                <Label htmlFor="title" className=" font-medium">
                  Event Name
                </Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Annual Club Meeting"
                  required
                  className="border-gray-300"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description" className=" font-medium">
                  Description
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your event..."
                  required
                  className="border-gray-300 min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="date" className=" font-medium">
                    Date
                  </Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="border-gray-300"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="time" className=" font-medium">
                    Time
                  </Label>
                  <Input
                    id="time"
                    name="time"
                    type="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                    className="border-gray-300"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="location" className=" font-medium">
                  Location
                </Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g., Student Center Room 101"
                  required
                  className="border-gray-300 mb-4"
                />

                <div className="space-y-4">
                  <Label>Event Type</Label>
                  <EventTagSelector
                    selectedTags={formData.tags}
                    onTagToggle={handleTagToggle}
                  />
                </div>
              </div>
            </div>

            {/* Event Metrics */}
            <div className="space-y-4 pt-4 border-t border-gray-200">
              <h3 className="text-lg font-semibold ">Event Metrics</h3>

              <div className="grid grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="attendance" className=" font-medium">
                    Attendance
                  </Label>
                  <Input
                    id="attendance"
                    name="attendance"
                    type="number"
                    min="0"
                    value={formData.attendance}
                    onChange={handleChange}
                    className="border-gray-300"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="budget" className=" font-medium">
                    Budget ($)
                  </Label>
                  <Input
                    id="budget"
                    name="budget"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.budget}
                    onChange={handleChange}
                    className="border-gray-300"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="engagement" className=" font-medium">
                    Engagement
                  </Label>
                  <Input
                    id="engagement"
                    name="engagement"
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.engagement}
                    onChange={handleChange}
                    className="border-gray-300"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="comments" className=" font-medium">
                  Comments
                </Label>
                <Textarea
                  id="comments"
                  name="comments"
                  value={formData.comments}
                  onChange={handleChange}
                  placeholder="Add any additional notes or comments..."
                  className="border-gray-300 min-h-[80px]"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="">
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
