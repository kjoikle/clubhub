const logOutUserMock = jest.fn();
const signOutMock = jest.fn().mockResolvedValue({});
const pushMock = jest.fn();
const refreshMock = jest.fn();

jest.mock("@/context/UserContext", () => ({
  useUser: () => ({ logOutUser: logOutUserMock }),
}));
jest.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { signOut: signOutMock } }),
}));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}));

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { LogoutButton } from "../logout-button";

describe("LogoutButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the button", () => {
    render(<LogoutButton />);
    expect(screen.getByRole("button", { name: /logout/i })).toBeInTheDocument();
  });

  it("calls logout logic on click", async () => {
    render(<LogoutButton />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(signOutMock).toHaveBeenCalled();
      expect(logOutUserMock).toHaveBeenCalled();
      expect(pushMock).toHaveBeenCalledWith("/");
      expect(refreshMock).toHaveBeenCalled();
    });
  });
});
