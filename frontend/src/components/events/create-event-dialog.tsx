"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { Event, EventTag } from "@/types/events";
import { EventTagSelector } from "./event-tag-selector";
import { createTimestamp, joinTagsArray } from "@/lib/date-utils";

interface CreateEventDialogProps {
  onCreateEvent: (event: Omit<Event, "id" | "created_at">) => void;
}

export function CreateEventDialog({ onCreateEvent }: CreateEventDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    tags: [] as EventTag[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onCreateEvent({
        title: formData.title,
        description: formData.description,
        timestamp: createTimestamp(formData.date, formData.time),
        location: formData.location,
        tags: joinTagsArray(formData.tags),
      });
      setOpen(false);
      setFormData({
        title: "",
        description: "",
        date: "",
        time: "",
        location: "",
        tags: [],
      });
    } catch (error) {
      console.error("Failed to create event:", error);
      // Keep the dialog open on error so user can retry
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="">
          <Plus className="mr-2 h-4 w-4" />
          Create Event
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              Create New Event
            </DialogTitle>
            <DialogDescription className="">
              Fill in the details for your new event. All fields are required.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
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
                className="border-gray-300"
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Event Type</h3>
              <EventTagSelector
                selectedTags={formData.tags}
                onTagToggle={(tag) => {
                  setFormData((prev) => ({
                    ...prev,
                    tags: prev.tags.includes(tag)
                      ? prev.tags.filter((t) => t !== tag)
                      : [...prev.tags, tag],
                  }));
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-gray-300"
            >
              Cancel
            </Button>
            <Button type="submit" className="" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Event"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
