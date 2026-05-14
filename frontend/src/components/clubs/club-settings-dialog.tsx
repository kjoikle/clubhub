"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Settings } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Club, ClubYearData } from "@/types/club";
import { getAcademicYearsList } from "@/lib/year-utils";
import { Skeleton } from "../ui/skeleton";

interface ClubSettingsDialogProps {
  club: Club;
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

// API Functions
const fetchClubYearData = async (
  clubId: number,
  yearString: string
): Promise<ClubYearData | null> => {
  const response = await fetch(`/api/clubs/${clubId}/year/${yearString}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  const data = await response.json();
  if (!response.ok || "error" in data) {
    throw new Error(data.error || "Failed to fetch club year data");
  }
  // Return null if empty object (no data exists for this year)
  if (Object.keys(data).length === 0) {
    return null;
  }
  return data;
};

const updateClubGeneralData = async ({
  clubId,
  name,
  description,
}: {
  clubId: number;
  name: string;
  description: string;
}): Promise<Club> => {
  const response = await fetch(`/api/clubs/${clubId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description }),
  });

  const result = await response.json();
  if (!response.ok || "error" in result) {
    throw new Error(result.error || "Failed to update club");
  }
  return result;
};

const updateClubYearData = async ({
  clubId,
  yearString,
  data,
}: {
  clubId: number;
  yearString: string;
  data: {
    budget?: number;
    members_count?: number;
    goals?: string;
  };
}): Promise<ClubYearData> => {
  const response = await fetch(`/api/clubs/${clubId}/year/${yearString}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await response.json();
  if (!response.ok || "error" in result) {
    throw new Error(result.error || "Failed to update club year data");
  }
  return result;
};

export default function ClubSettingsDialog(props: ClubSettingsDialogProps) {
  const { club, trigger, onSuccess } = props;
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [clubName, setClubName] = useState(club.name);
  const [clubDescription, setClubDescription] = useState(
    club.description || ""
  );

  // Year-specific data state
  const years = getAcademicYearsList();
  const currentYear = years[0];
  const [selectedYear, setSelectedYear] = useState<string>(currentYear);
  const [budget, setBudget] = useState<string>("");
  const [membersCount, setMembersCount] = useState<string>("");
  const [goals, setGoals] = useState<string>("");

  // Reset form to initial state
  const resetForm = () => {
    setClubName(club.name);
    setClubDescription(club.description || "");
    setSelectedYear(currentYear);
    setBudget("");
    setMembersCount("");
    setGoals("");
  };

  // Fetch club year data when year changes
  const {
    data: clubYearData,
    isLoading: isLoadingYearData,
    error: yearDataError,
  } = useQuery<ClubYearData | null, Error>({
    queryKey: ["clubYearData", club.id, selectedYear],
    queryFn: () => fetchClubYearData(club.id, selectedYear),
    enabled: !!selectedYear && open,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Update form fields when year data is loaded
  useEffect(() => {
    if (clubYearData) {
      setBudget(clubYearData.budget?.toString() || "");
      setMembersCount(clubYearData.members_count?.toString() || "");
      setGoals(clubYearData.goals || "");
    } else {
      // Reset form when no data
      setBudget("");
      setMembersCount("");
      setGoals("");
    }
  }, [clubYearData]);

  // Mutation for updating club general data
  const updateGeneralDataMutation = useMutation({
    mutationFn: updateClubGeneralData,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clubGeneral", club.id] });
    },
  });

  // Mutation for updating club year data
  const updateYearDataMutation = useMutation({
    mutationFn: updateClubYearData,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["clubYearData", club.id, selectedYear],
      });
      queryClient.invalidateQueries({ queryKey: ["clubGeneral", club.id] });
      queryClient.invalidateQueries({ queryKey: ["clubDashboard", club.id] });
    },
  });

  const handleGenerateJoinCode = async () => {
    try {
      const res = await fetch(`/api/clubs/${club.id}/generate-code`, {
        method: "POST",
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          err?.error || `Failed to generate join code: ${res.status}`
        );
      }

      // Trigger refetch of club data
      queryClient.invalidateQueries({ queryKey: ["clubGeneral", club.id] });
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Update club general info
      await updateGeneralDataMutation.mutateAsync({
        clubId: club.id,
        name: clubName,
        description: clubDescription,
      });

      // Update club year data if year is selected
      if (selectedYear) {
        await updateYearDataMutation.mutateAsync({
          clubId: club.id,
          yearString: selectedYear,
          data: {
            budget: budget ? parseFloat(budget) : undefined,
            members_count: membersCount
              ? parseInt(membersCount, 10)
              : undefined,
            goals: goals || undefined,
          },
        });
      }

      // Close dialog and reset form on success
      setOpen(false);
      resetForm();
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
    }
  };

  const isLoading =
    updateGeneralDataMutation.isPending || updateYearDataMutation.isPending;
  const submissionError =
    updateGeneralDataMutation.error?.message ||
    updateYearDataMutation.error?.message;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ? (
          trigger
        ) : (
          <Button variant="ghost" size="icon">
            <Settings className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] my-4 overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Club Settings</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="clubName">Club name</Label>
              <Input
                id="clubName"
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                placeholder="Club name"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="clubDescription">Description</Label>
              <Textarea
                id="clubDescription"
                value={clubDescription}
                onChange={(e) => setClubDescription(e.target.value)}
                placeholder="Club description"
                className="resize-vertical"
                rows={3}
              />
            </div>

            <div className="grid gap-2">
              <Label>Join Code</Label>
              <div className="flex gap-2 items-center">
                <div className="font-mono bg-muted px-2 py-1 rounded">
                  {club.join_code || "No code generated"}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateJoinCode}
                  disabled={isLoading}
                >
                  Generate New Code
                </Button>
              </div>
            </div>
          </div>
          <div className="space-y-4 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Year Specific Info
              </h3>
              <div className="flex items-center gap-2">
                <Label htmlFor="year" className="text-sm">
                  Year:
                </Label>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="h-9 w-30">
                    <SelectValue defaultValue={currentYear} />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {isLoadingYearData ? (
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="budget">Budget</Label>
                  <Skeleton className="h-8 w-full" />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="membersCount">Members Count</Label>
                  <Skeleton className="h-8 w-full" />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="goals">Goals</Label>
                  <Skeleton className="h-16 w-full" />
                </div>
              </div>
            ) : (
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="budget">Budget</Label>
                  <Input
                    id="budget"
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="Enter budget amount"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="membersCount">Members Count</Label>
                  <Input
                    id="membersCount"
                    type="number"
                    value={membersCount}
                    onChange={(e) => setMembersCount(e.target.value)}
                    placeholder="Enter number of members"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="goals">Goals</Label>
                  <Textarea
                    id="goals"
                    value={goals}
                    onChange={(e) => setGoals(e.target.value)}
                    placeholder="Enter goals for the year"
                    className="resize-vertical"
                    rows={4}
                  />
                </div>
              </div>
            )}
          </div>

          {submissionError && (
            <div className="text-sm text-red-500 text-center py-4">
              {submissionError}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
