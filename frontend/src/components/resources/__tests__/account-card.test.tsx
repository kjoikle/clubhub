import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AccountCard } from "../account-card";
import { Account } from "@/types/resources";

// Mock EditDialog
jest.mock("../../common/edit-dialog", () => ({
  EditDialog: ({ open }: any) => open ? <div data-testid="edit-dialog" /> : null,
}));

const mockAccount: Account = {
  id: "1",
  platform: "Instagram",
  username: "insta_user",
  password: "pass123",
  password_handler: "Alice",
  email: "insta@example.com",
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

describe("AccountCard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders platform, username, handler, and email", () => {
    render(
      <AccountCard
        account={mockAccount}
        updateAccountMutation={mockUpdateMutation as any}
        deleteAccountMutation={mockDeleteMutation as any}
      />
    );
    expect(screen.getByText("Instagram")).toBeInTheDocument();
    expect(screen.getByText(/insta_user/i)).toBeInTheDocument();
    expect(screen.getByText(/Handler: Alice/i)).toBeInTheDocument();
    expect(screen.getByText("insta@example.com")).toBeInTheDocument();
  });

  it("renders password if present", () => {
    render(
      <AccountCard
        account={mockAccount}
        updateAccountMutation={mockUpdateMutation as any}
        deleteAccountMutation={mockDeleteMutation as any}
      />
    );
    expect(screen.getByText(/Password: pass123/i)).toBeInTheDocument();
  });

  it("opens edit dialog when edit button is clicked", () => {
    render(
      <AccountCard
        account={mockAccount}
        updateAccountMutation={mockUpdateMutation as any}
        deleteAccountMutation={mockDeleteMutation as any}
      />
    );
    fireEvent.click(screen.getAllByRole("button")[0]); // Edit button
    expect(screen.getByTestId("edit-dialog")).toBeInTheDocument();
  });

  it("calls delete mutation when delete button is clicked", () => {
    render(
      <AccountCard
        account={mockAccount}
        updateAccountMutation={mockUpdateMutation as any}
        deleteAccountMutation={mockDeleteMutation as any}
      />
    );
    fireEvent.click(screen.getAllByRole("button")[1]); // Delete button
    expect(mockDeleteMutation.mutate).toHaveBeenCalledWith(
      "1",
      expect.any(Object)
    );
  });
});
