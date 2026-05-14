import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import SettingsDialouge from "../settings-dialouge";
import { useUser } from "@/context/UserContext";

jest.mock("@/context/UserContext");

describe("SettingsDialouge", () => {
  const user = { displayName: "Jane Doe" };
  const refetchUser = jest.fn();

  beforeEach(() => {
    (useUser as jest.Mock).mockReturnValue({ user, refetchUser });
    jest.clearAllMocks();
  });

  it("renders trigger and dialog", () => {
    render(<SettingsDialouge trigger={<button>Open</button>} />);
    expect(screen.getByText("Open")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Open"));
    expect(screen.getByText(/user settings/i)).toBeInTheDocument();
  });

  it("shows display name input and saves", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    });
    render(<SettingsDialouge trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByText("Open"));
    const input = screen.getByLabelText(/display name/i);
    fireEvent.change(input, { target: { value: "New Name" } });
    fireEvent.click(screen.getByText(/save$/i));
    await waitFor(() => expect(refetchUser).toHaveBeenCalled());
  });

  it("shows error on failed save", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: "fail" }),
    });
    render(<SettingsDialouge trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByText("Open"));
    fireEvent.click(screen.getByText(/save$/i));
    await waitFor(() =>
      expect(screen.getByText(/failed to update profile/i)).toBeInTheDocument()
    );
  });

  it("shows loading state", async () => {
    global.fetch = jest.fn(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                status: 200,
                json: async () => ({}),
              } as any),
            100
          )
        )
    );
    render(<SettingsDialouge trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByText("Open"));
    fireEvent.click(screen.getByText(/save$/i));
    expect(screen.getByText(/saving/i)).toBeInTheDocument();
  });

  it("closes dialog on cancel button", async () => {
    render(<SettingsDialouge trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByText("Open"));
    expect(screen.getByText(/user settings/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText("Cancel"));
    // Dialog should close, so user settings should not be visible
    await waitFor(() =>
      expect(screen.queryByText(/user settings/i)).not.toBeInTheDocument()
    );
  });

  it("calls onSuccess callback after successful save", async () => {
    const onSuccess = jest.fn();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    });
    render(
      <SettingsDialouge trigger={<button>Open</button>} onSuccess={onSuccess} />
    );
    fireEvent.click(screen.getByText("Open"));
    const input = screen.getByLabelText(/display name/i);
    fireEvent.change(input, { target: { value: "New Name" } });
    fireEvent.click(screen.getByText(/save$/i));
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
  });

  it("submits form and closes dialog on Enter key in input", async () => {
    const onSuccess = jest.fn();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    });
    render(
      <SettingsDialouge trigger={<button>Open</button>} onSuccess={onSuccess} />
    );
    fireEvent.click(screen.getByText("Open"));
    const input = screen.getByLabelText(/display name/i);
    fireEvent.change(input, { target: { value: "New Name" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", charCode: 13 });
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    await waitFor(() =>
      expect(screen.queryByText(/user settings/i)).not.toBeInTheDocument()
    );
  });

  it("submits and closes dialog without onSuccess prop", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    });
    render(<SettingsDialouge trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByText("Open"));
    const input = screen.getByLabelText(/display name/i);
    fireEvent.change(input, { target: { value: "New Name" } });
    fireEvent.click(screen.getByText(/save$/i));
    await waitFor(() =>
      expect(screen.queryByText(/user settings/i)).not.toBeInTheDocument()
    );
  });

  it("shows error if fetch throws", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("Network error"));
    render(<SettingsDialouge trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByText("Open"));
    fireEvent.click(screen.getByText(/save$/i));
    await waitFor(() =>
      expect(screen.getByText(/failed to update profile/i)).toBeInTheDocument()
    );
  });

  it("shows error if res.json() throws", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => {
        throw new Error("bad json");
      },
    });
    render(<SettingsDialouge trigger={<button>Open</button>} />);
    fireEvent.click(screen.getByText("Open"));
    fireEvent.click(screen.getByText(/save$/i));
    await waitFor(() =>
      expect(screen.getByText(/failed to update profile/i)).toBeInTheDocument()
    );
  });
});
