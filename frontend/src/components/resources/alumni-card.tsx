/**
 * AlumniCard component
 * Displays information for a single alum, with options to edit and delete.
 * Handles local delete loading state for spinner feedback.
 */
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Mail, Phone, MapPin, Loader2 } from "lucide-react";
import { SlSocialLinkedin } from "react-icons/sl";
import { Alum, alumFields } from "@/types/resources";
import { EditDialog } from "../common/edit-dialog";
import { UseMutationResult } from "@tanstack/react-query";

interface AlumniCardProps {
  alum: Alum;
  updateAlumMutation: UseMutationResult<any, Error, Alum, unknown>;
  deleteAlumMutation: UseMutationResult<any, Error, string, unknown>;
}

const getYearColor = (year: number) => {
  const currentYear = new Date().getFullYear();
  const diff = year - currentYear;

  switch (diff) {
    case 0:
      return "bg-green-100 text-green-800"; // Current year
    case -1:
      return "bg-blue-100 text-blue-800"; // Last year
    case -2:
      return "bg-yellow-100 text-yellow-800"; // Two years ago
    default:
      return "bg-gray-100 text-gray-800"; // Other years
  }
};

const getPositionColor = (position: string) => {
  switch (position.toLowerCase()) {
    case "president":
      return "bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100";
    case "vice president":
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-800 dark:text-indigo-100";
    case "secretary":
      return "bg-teal-100 text-teal-800 dark:bg-teal-800 dark:text-teal-100";
    case "treasurer":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100";
  }
};

/**
 * AlumniCard React component
 * @param alum - The alum data
 * @param updateAlumMutation - React Query mutation for updating alum
 * @param deleteAlumMutation - React Query mutation for deleting alum
 */
export function AlumniCard({
  alum,
  updateAlumMutation,
  deleteAlumMutation,
}: AlumniCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { mutate: deleteMutate } = deleteAlumMutation;

  const handleDeleteAlum = async () => {
    setIsDeleting(true);
    deleteMutate(alum.id, {
      onSettled: () => setIsDeleting(false),
    });
  };

  return (
    <Card key={alum.id} className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{alum.name}</CardTitle>
            {alum.graduation_year && (
              <Badge
                className={
                  getYearColor(alum.graduation_year) +
                  " px-2 py-1 font-medium border border-transparent"
                }
              >
                Class of {alum.graduation_year}
              </Badge>
            )}
            {alum.club_position && (
              <Badge
                className={
                  getPositionColor(alum.club_position) +
                  " px-2 py-1 font-medium border border-transparent"
                }
              >
                {alum.club_position}
              </Badge>
            )}
            {alum.major && (
              <Badge className="bg-gray-100 text-gray-800 px-2 py-1 font-medium border border-transparent">
                {alum.major}
              </Badge>
            )}
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditOpen(true);
              }}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDeleteAlum()}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {alum.current_company ||
          (alum.current_position && (
            <div>
              <p className="font-medium">{alum.current_position}</p>
              <p className="text-sm text-muted-foreground">
                {alum.current_company}
              </p>
            </div>
          ))}
        <div className="space-y-2">
          {alum.email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <a
                href={`mailto:${alum.email}`}
                className="text-blue-600 hover:underline"
              >
                {alum.email}
              </a>
            </div>
          )}

          {alum.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <a
                href={`tel:${alum.phone}`}
                className="text-blue-600 hover:underline"
              >
                {alum.phone}
              </a>
            </div>
          )}

          {alum.linkedin && (
            <div className="flex items-center gap-2 text-sm">
              <SlSocialLinkedin className="h-4 w-4 text-muted-foreground" />
              <a
                href={alum.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                LinkedIn Profile
              </a>
            </div>
          )}

          {alum.location && (
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              {alum.location}
            </div>
          )}
        </div>

        {alum.notes && (
          <div className="pt-2 border-t">
            <p className="text-sm text-muted-foreground">{alum.notes}</p>
          </div>
        )}
      </CardContent>
      {/* Edit Dialog */}
      <EditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        fields={alumFields}
        initialData={alum}
        mutation={updateAlumMutation}
        title="Edit Alum"
        description="Update the alum details below."
      />
    </Card>
  );
}
