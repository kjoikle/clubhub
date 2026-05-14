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
import { getCurrentAcademicYear } from "@/lib/year-utils";

interface CreateClubDialogProps {
  onCreateSuccess: () => void;
}

export function CreateClubDialog({ onCreateSuccess }: CreateClubDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    budget: "",
    membersCount: "",
    goals: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [joinCode, setJoinCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // First, create the club
      const createResponse = await fetch("/api/clubs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
        }),
      });

      const createData = await createResponse.json();

      if (!createResponse.ok) {
        setError(createData.error || "Failed to create club");
        setIsLoading(false);
        return;
      }

      const clubId = createData.id;

      // Create initial club year data if any fields are provided
      if (formData.budget || formData.membersCount || formData.goals) {
        const currentYear = getCurrentAcademicYear();
        const yearData: {
          budget?: number;
          members_count?: number;
          goals?: string;
        } = {};

        if (formData.budget) yearData.budget = parseFloat(formData.budget);
        if (formData.membersCount)
          yearData.members_count = parseInt(formData.membersCount, 10);
        if (formData.goals) yearData.goals = formData.goals;

        const yearResponse = await fetch(
          `/api/clubs/${clubId}/year/${currentYear}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(yearData),
          }
        );

        if (!yearResponse.ok) {
          console.warn("Failed to create initial club year data");
        }
      }

      // Generate a join code for the new club
      const codeResponse = await fetch(`/api/clubs/${clubId}/generate-code`, {
        method: "POST",
      });

      const codeData = await codeResponse.json();

      if (codeResponse.ok && codeData.join_code) {
        setJoinCode(codeData.join_code);
      }

      // Success!
      setFormData({
        name: "",
        description: "",
        budget: "",
        membersCount: "",
        goals: "",
      });
      // onCreateSuccess();
    } catch (err) {
      setError("An error occurred while creating the club");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({
      name: "",
      description: "",
      budget: "",
      membersCount: "",
      goals: "",
    });
    setError(null);
    setJoinCode(null);
    onCreateSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Club
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
        {!joinCode ? (
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Create a New Club</DialogTitle>
              <DialogDescription>
                Create a new club and get a join code to share with members.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Club Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter club name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Enter club description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                />
              </div>

              <div className="border-t pt-4 mt-2">
                <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
                  Initial Year Info (Optional)
                </h3>
                <div className="grid gap-3">
                  <div className="grid gap-2">
                    <Label htmlFor="budget">Budget</Label>
                    <Input
                      id="budget"
                      type="number"
                      placeholder="Enter budget amount"
                      value={formData.budget}
                      onChange={(e) =>
                        setFormData({ ...formData, budget: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="membersCount">Members Count</Label>
                    <Input
                      id="membersCount"
                      type="number"
                      placeholder="Enter number of members"
                      value={formData.membersCount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          membersCount: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="goals">Goals</Label>
                    <Textarea
                      id="goals"
                      placeholder="Enter goals for the year"
                      value={formData.goals}
                      onChange={(e) =>
                        setFormData({ ...formData, goals: e.target.value })
                      }
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
                  {error}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !formData.name.trim()}
              >
                {isLoading ? "Creating..." : "Create Club"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Club Created Successfully!</DialogTitle>
              <DialogDescription>
                Share this join code with members to let them join your club.
              </DialogDescription>
            </DialogHeader>
            <div className="py-6">
              <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-lg text-center">
                <Label className="text-sm text-gray-600 dark:text-gray-400 block mb-2">
                  Join Code
                </Label>
                <div className="text-4xl font-bold tracking-wider text-gray-900 dark:text-gray-100">
                  {joinCode}
                </div>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">
                Members can use this code to join your club.
              </p>
            </div>
            <DialogFooter>
              <Button onClick={handleClose}>Done</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
