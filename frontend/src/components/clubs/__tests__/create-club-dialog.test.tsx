/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { CreateClubDialog } from "../create-club-dialog";

describe("CreateClubDialog", () => {
  const onCreateSuccess = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();

    // Default fetch mock to prevent unhandled fetch errors
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({ id: 1, join_code: "CODE123" }),
      })
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders the create club button", () => {
    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    expect(
      screen.getByRole("button", { name: /create club/i })
    ).toBeInTheDocument();
  });

  it("opens the dialog when button is clicked", async () => {
    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    await waitFor(() => {
      expect(screen.getByText("Create a New Club")).toBeInTheDocument();
      expect(
        screen.getByText(/create a new club and get a join code/i)
      ).toBeInTheDocument();
    });
  });

  it("displays form fields", async () => {
    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/club name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    });
  });

  it("requires club name to submit", async () => {
    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    const submitButton = screen.getByRole("button", { name: /create club/i });
    expect(submitButton).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/club name/i), {
      target: { value: "My Club" },
    });
    expect(
      screen.getByRole("button", { name: /create club/i })
    ).not.toBeDisabled();
  });

  it("submits form and shows join code", async () => {
    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    fireEvent.change(screen.getByLabelText(/club name/i), {
      target: { value: "My Club" },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: "Fun club" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(2); // create club + generate code
      expect(
        screen.getByText("Club Created Successfully!")
      ).toBeInTheDocument();
      expect(screen.getByText("CODE123")).toBeInTheDocument();
    });
  });

  it("submits form with initial year info and sends PUT with parsed numbers", async () => {
    // Setup fetch to handle: create (1), put year (2), generate code (3)
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 42 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ join_code: "JOIN42" }),
      });

    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    fireEvent.change(screen.getByLabelText(/club name/i), {
      target: { value: "My Club" },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: "Fun club" },
    });

    // Fill initial year fields
    fireEvent.change(screen.getByLabelText(/budget/i), {
      target: { value: "123.45" },
    });
    fireEvent.change(screen.getByLabelText(/members count/i), {
      target: { value: "12" },
    });
    fireEvent.change(screen.getByLabelText(/goals/i), {
      target: { value: "Increase engagement" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));

    // Inspect the PUT call (second call) options
    const putCall = (fetch as jest.Mock).mock.calls[1];
    const putOptions = putCall[1];
    expect(putOptions.method).toBe("PUT");
    const body = JSON.parse(putOptions.body);
    expect(body).toEqual({
      budget: 123.45,
      members_count: 12,
      goals: "Increase engagement",
    });

    // Ensure join code displayed from third call
    await waitFor(() => {
      expect(
        screen.getByText("Club Created Successfully!")
      ).toBeInTheDocument();
      expect(screen.getByText("JOIN42")).toBeInTheDocument();
    });
  });

  it("continues to generate code when year PUT fails", async () => {
    // create ok, put fails, generate-code ok
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 99 }) })
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: "bad" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ join_code: "CODE99" }),
      });

    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    fireEvent.change(screen.getByLabelText(/club name/i), {
      target: { value: "My Club" },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: "Fun club" },
    });
    fireEvent.change(screen.getByLabelText(/budget/i), {
      target: { value: "10" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));

    // join code should still be shown despite PUT failing
    await waitFor(() => {
      expect(screen.getByText("CODE99")).toBeInTheDocument();
    });
  });

  it("closes dialog when Done is clicked and calls onCreateSuccess", async () => {
    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    fireEvent.change(screen.getByLabelText(/club name/i), {
      target: { value: "My Club" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    await waitFor(() =>
      expect(screen.getByText("CODE123")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole("button", { name: /done/i }));

    await waitFor(() => {
      expect(screen.queryByText("CODE123")).not.toBeInTheDocument();
      expect(onCreateSuccess).toHaveBeenCalled();
    });
  });

  it("resets form on cancel", async () => {
    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    fireEvent.change(screen.getByLabelText(/club name/i), {
      target: { value: "My Club" },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: "Fun club" },
    });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));

    await waitFor(() => {
      fireEvent.click(screen.getByRole("button", { name: /create club/i }));
      expect(screen.getByLabelText(/club name/i)).toHaveValue("");
      expect(screen.getByLabelText(/description/i)).toHaveValue("");
    });
  });

  it("displays error if create club API fails", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Server error" }),
    });

    render(<CreateClubDialog onCreateSuccess={onCreateSuccess} />);
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    fireEvent.change(screen.getByLabelText(/club name/i), {
      target: { value: "My Club" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create club/i }));

    await waitFor(() => {
      expect(screen.getByText("Server error")).toBeInTheDocument();
    });
  });
});
