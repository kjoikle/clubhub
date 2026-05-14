"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  DollarSign,
  TrendingUp,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
} from "lucide-react";
import { EditEventDialog } from "./edit-event-dialog";
import { Event, EVENT_TAGS } from "@/types/events";
import {
  getTwelveHourTimeFromTimestamp,
  isPastTimestamp,
  parseTagsString,
} from "@/lib/date-utils";

const getTagVariant = (tag: string) => {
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
};

interface EventCardProps {
  event: Event;
  onDeleteEvent?: (eventId: string) => void | Promise<void>;
  onUpdateEvent?: (
    eventId: string,
    updatedEvent: Partial<Event>
  ) => void | Promise<void>;
}

export function EventCard({
  event,
  onUpdateEvent,
  onDeleteEvent,
}: EventCardProps) {
  const [showMore, setShowMore] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const eventDate = new Date(event.timestamp);
  const formattedDate = eventDate.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const eventTime = getTwelveHourTimeFromTimestamp(event.timestamp);
  const tags = parseTagsString(event.tags);
  const isPast = isPastTimestamp(event.timestamp);

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200 h-fit">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl font-bold">{event.title}</CardTitle>
            <CardDescription className="mt-2">
              {event.description}
            </CardDescription>
            {tags && tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {tags.map((tag) => {
                  const tagInfo = EVENT_TAGS.find((t) => t.value === tag);
                  return tagInfo ? (
                    <Badge
                      key={tag}
                      variant={getTagVariant(tag)}
                      className="text-xs"
                    >
                      {tagInfo.label}
                    </Badge>
                  ) : null;
                })}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isPast && (
              <Badge variant="secondary" className="">
                Past
              </Badge>
            )}
            {onUpdateEvent && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setEditOpen(true)}
                className="h-8 w-8 "
                aria-label="Edit event"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {onDeleteEvent && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDeleteEvent(event.id)}
                className="h-8 w-8 "
                aria-label="Delete event"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm ">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 " />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 " />
            <span>{eventTime}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 " />
            <span>{event.location}</span>
          </div>
        </div>

        {/* Show More Section */}
        {showMore && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
            <div className="flex items-center gap-2 text-sm ">
              <Users className="h-4 w-4 " />
              <span className="font-medium">Attendance:</span>
              <span>{event.attendance || 0}</span>
            </div>
            <div className="flex items-center gap-2 text-sm ">
              <DollarSign className="h-4 w-4 " />
              <span className="font-medium">Budget:</span>
              <span>${(event.budget || 0).toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm ">
              <TrendingUp className="h-4 w-4 " />
              <span className="font-medium">Engagement:</span>
              <span>{(event.engagement || 0).toFixed(1)}</span>
            </div>
            {event.comments && (
              <div className="flex items-start gap-2 text-sm ">
                <MessageSquare className="h-4 w-4  mt-0.5" />
                <div className="flex-1">
                  <span className="font-medium block mb-1">Comments:</span>
                  <p className="">{event.comments}</p>
                </div>
              </div>
            )}
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowMore(!showMore)}
          className="w-full mt-3"
        >
          {showMore ? (
            <>
              <ChevronUp className="h-4 w-4 mr-1" />
              Show Less
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4 mr-1" />
              Show More
            </>
          )}
        </Button>
      </CardContent>

      {/* Edit Dialog */}
      {onUpdateEvent && (
        <EditEventDialog
          event={event}
          open={editOpen}
          onOpenChange={setEditOpen}
          onUpdateEvent={onUpdateEvent}
        />
      )}
    </Card>
  );
}
