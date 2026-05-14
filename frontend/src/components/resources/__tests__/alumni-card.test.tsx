import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AlumniCard } from "../alumni-card";
import { Alum } from "@/types/resources";

// Mock EditDialog
jest.mock("../../common/edit-dialog", () => ({
  EditDialog: ({ open }: any) => open ? <div data-testid="edit-dialog" /> : null,
}));

const mockAlum: Alum = {
  id: "1",
  name: "Alice",
  graduation_year: 2022,
  club_position: "President",
  major: "CS",
  email: "alice@example.com",
  phone: "123-456-7890",
  linkedin: "https://linkedin.com/in/alice",
  location: "New Haven",
  notes: "Great alum!",
  club_id: "club1",
};

const mockUpdateMutation = {
  mutate: jest.fn(),
  isPending: false,
};
const mockDeleteMutation = {
  mutate: jest.fn(),
  isPending: false,
};

describe("AlumniCard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders alum name, year, position, and major", () => {
    render(
      <AlumniCard
        alum={mockAlum}
        updateAlumMutation={mockUpdateMutation as any}
        deleteAlumMutation={mockDeleteMutation as any}
      />
    );
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText(/Class of 2022/i)).toBeInTheDocument();
    expect(screen.getByText(/President/i)).toBeInTheDocument();
    expect(screen.getByText(/CS/i)).toBeInTheDocument();
  });

  it("renders contact info and LinkedIn", () => {
    render(
      <AlumniCard
        alum={mockAlum}
        updateAlumMutation={mockUpdateMutation as any}
        deleteAlumMutation={mockDeleteMutation as any}
      />
    );
    expect(screen.getByText("alice@example.com")).toBeInTheDocument();
    expect(screen.getByText("123-456-7890")).toBeInTheDocument();
    expect(screen.getByText("LinkedIn Profile")).toBeInTheDocument();
    expect(screen.getByText("New Haven")).toBeInTheDocument();
  });

  it("renders notes if present", () => {
    render(
      <AlumniCard
        alum={mockAlum}
        updateAlumMutation={mockUpdateMutation as any}
        deleteAlumMutation={mockDeleteMutation as any}
      />
    );
    expect(screen.getByText(/Great alum!/i)).toBeInTheDocument();
  });

  it("opens edit dialog when edit button is clicked", () => {
    render(
      <AlumniCard
        alum={mockAlum}
        updateAlumMutation={mockUpdateMutation as any}
        deleteAlumMutation={mockDeleteMutation as any}
      />
    );
    fireEvent.click(screen.getAllByRole("button")[0]); // Edit button
    expect(screen.getByTestId("edit-dialog")).toBeInTheDocument();
  });

  it("calls delete mutation when delete button is clicked", () => {
    render(
      <AlumniCard
        alum={mockAlum}
        updateAlumMutation={mockUpdateMutation as any}
        deleteAlumMutation={mockDeleteMutation as any}
      />
    );
    fireEvent.click(screen.getAllByRole("button")[1]); // Delete button
    expect(mockDeleteMutation.mutate).toHaveBeenCalledWith(
      "1",
      expect.any(Object)
    );
  });

  it("shows loader when deleting", async () => {
    const deleteMut = jest.fn();
    const deleteMutation = { mutate: deleteMut } as any;

    const { container } = render(
      <AlumniCard
        alum={mockAlum}
        updateAlumMutation={mockUpdateMutation as any}
        deleteAlumMutation={deleteMutation}
      />
    );

    // Click delete and ensure loader appears while isDeleting is true
    fireEvent.click(screen.getAllByRole("button")[1]);

    // Wait for the loader (SVG with animate-spin class) to appear in the rendered container
    await waitFor(() => {
      const loader = container.querySelector("svg.animate-spin");
      expect(loader).toBeTruthy();
    });
  });

  it.each([
    [new Date().getFullYear(), "bg-green-100"],
    [new Date().getFullYear() - 1, "bg-blue-100"],
    [new Date().getFullYear() - 2, "bg-yellow-100"],
    [new Date().getFullYear() - 5, "bg-gray-100"],
  ])("renders correct year badge color for %i", (year, expectedClass) => {
    const alum = { ...mockAlum, graduation_year: year };
    render(
      <AlumniCard
        alum={alum}
        updateAlumMutation={mockUpdateMutation as any}
        deleteAlumMutation={mockDeleteMutation as any}
      />
    );
    const badge = screen.getByText(new RegExp(`Class of ${year}`));
    expect(badge.className).toContain(expectedClass);
  });

  it.each([
    ["President", "bg-purple-100"],
    ["Vice President", "bg-indigo-100"],
    ["Secretary", "bg-teal-100"],
    ["Treasurer", "bg-yellow-100"],
    ["Member", "bg-gray-100"],
  ])("renders correct position badge color for %s", (pos, expected) => {
    const alum = { ...mockAlum, club_position: pos };
    render(
      <AlumniCard
        alum={alum}
        updateAlumMutation={mockUpdateMutation as any}
        deleteAlumMutation={mockDeleteMutation as any}
      />
    );
    const badge = screen.getByText(new RegExp(pos, "i"));
    expect(badge.className).toContain(expected);
  });
});
