import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import '@testing-library/jest-dom';
import { JoinClubDialog } from "../join-club-dialog";

// Mock fetch globally
global.fetch = jest.fn();

describe("JoinClubDialog", () => {
  const onJoinSuccess = jest.fn();

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders trigger button", () => {
    render(<JoinClubDialog onJoinSuccess={onJoinSuccess} />);
    expect(screen.getByRole("button", { name: /Join Club/i })).toBeInTheDocument();
  });

  it("opens dialog when trigger button is clicked", async () => {
    render(<JoinClubDialog onJoinSuccess={onJoinSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));
    await waitFor(() => {
      expect(screen.getByText(/Join a Club/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Enter code \(e\.g\., ABC12345\)/i)).toBeInTheDocument();
    });
  });

  it("allows user to type join code", async () => {
    render(<JoinClubDialog onJoinSuccess={onJoinSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    const input = screen.getByPlaceholderText(/Enter code \(e\.g\., ABC12345\)/i);
    fireEvent.change(input, { target: { value: "abc123" } });
    expect(input).toHaveValue("abc123");
  });

  it("submits form and calls onJoinSuccess on success", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: "Joined" }),
    });

    render(<JoinClubDialog onJoinSuccess={onJoinSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    fireEvent.change(screen.getByPlaceholderText(/Enter code \(e\.g\., ABC12345\)/i), { target: { value: "ABC123" } });
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith("/api/clubs/join", expect.any(Object));
      expect(onJoinSuccess).toHaveBeenCalled();
    });
  });

  it("displays error message when API fails", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Invalid code" }),
    });

    render(<JoinClubDialog onJoinSuccess={onJoinSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    fireEvent.change(screen.getByPlaceholderText(/Enter code \(e\.g\., ABC12345\)/i), { target: { value: "BADCODE" } });
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    await waitFor(() => {
      expect(screen.getByText(/Invalid code/i)).toBeInTheDocument();
      expect(onJoinSuccess).not.toHaveBeenCalled();
    });
  });

  it("displays generic error when fetch throws", async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

    render(<JoinClubDialog onJoinSuccess={onJoinSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    fireEvent.change(screen.getByPlaceholderText(/Enter code \(e\.g\., ABC12345\)/i), { target: { value: "ABC123" } });
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    await waitFor(() => {
      expect(screen.getByText(/An error occurred while joining the club/i)).toBeInTheDocument();
      expect(onJoinSuccess).not.toHaveBeenCalled();
    });
  });

  it("closes dialog and resets state when cancel button is clicked", async () => {
    render(<JoinClubDialog onJoinSuccess={onJoinSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    const input = screen.getByPlaceholderText(/Enter code \(e\.g\., ABC12345\)/i);
    fireEvent.change(input, { target: { value: "ABC123" } });
    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));

    // First wait for the dialog to close
    await waitFor(() => {
      expect(screen.queryByText(/Join a Club/i)).not.toBeInTheDocument();
    });

    // Then reopen the dialog to check the input value
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));
    
    // Get a fresh reference to the input after reopening
    const newInput = await screen.findByPlaceholderText(/Enter code \(e\.g\., ABC12345\)/i);
    expect(newInput).toHaveValue("");
  });

  it("disables submit button when input is empty or loading", async () => {
    render(<JoinClubDialog onJoinSuccess={onJoinSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /Join Club/i }));

    const submitButton = screen.getByRole("button", { name: /Join Club/i });
    expect(submitButton).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText(/Enter code \(e\.g\., ABC12345\)/i), { target: { value: "ABC123" } });
    expect(submitButton).not.toBeDisabled();
  });
});
