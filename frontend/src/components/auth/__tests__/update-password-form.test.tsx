import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { UpdatePasswordForm } from "../update-password-form";

const updateUserMock = jest.fn();
const pushMock = jest.fn();

jest.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      updateUser: updateUserMock,
    },
  }),
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

describe("UpdatePasswordForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders form elements", () => {
    render(<UpdatePasswordForm />);
    expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /save new password/i })
    ).toBeInTheDocument();
  });

  it("shows error on failed update", async () => {
    updateUserMock.mockResolvedValue({ error: new Error("fail") });
    render(<UpdatePasswordForm />);
    fireEvent.change(screen.getByLabelText(/new password/i), {
      target: { value: "badpass" },
    });
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByText(/fail/i)).toBeInTheDocument());
  });

  it("redirects on success", async () => {
    updateUserMock.mockResolvedValue({ error: null });
    render(<UpdatePasswordForm />);
    fireEvent.change(screen.getByLabelText(/new password/i), {
      target: { value: "goodpass" },
    });
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/protected"));
  });

  it("shows loading state", async () => {
    updateUserMock.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(() => resolve({ error: null }), 100)
        )
    );
    render(<UpdatePasswordForm />);
    fireEvent.change(screen.getByLabelText(/new password/i), {
      target: { value: "loadingpass" },
    });
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByText(/saving/i)).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /save new password/i })
      ).not.toBeDisabled()
    );
  });
});
