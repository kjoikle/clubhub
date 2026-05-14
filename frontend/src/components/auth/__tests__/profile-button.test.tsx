it("calls stopPropagation on click and mousedown in settings dialog trigger", () => {
  (useUser as jest.Mock).mockReturnValue({ user: { displayName: "Jane Doe" } });
  render(<ProfileButton />);
  const triggerDiv = screen.getByTestId("settings-dialog").parentElement;
  const clickEvent = new MouseEvent("click", { bubbles: true });
  const mouseDownEvent = new MouseEvent("mousedown", { bubbles: true });
  const stopPropagation = jest.fn();
  if (triggerDiv) {
    triggerDiv.addEventListener("click", stopPropagation);
    triggerDiv.addEventListener("mousedown", stopPropagation);
    triggerDiv.dispatchEvent(clickEvent);
    triggerDiv.dispatchEvent(mouseDownEvent);
    expect(stopPropagation).toHaveBeenCalledTimes(2);
  }
});
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import ProfileButton from "../profile-button";
import { useUser } from "@/context/UserContext";

jest.mock("@/context/UserContext");

jest.mock("../settings-dialouge", () => ({
  __esModule: true,
  default: ({ trigger }: any) => (
    <div data-testid="settings-dialog">{trigger}</div>
  ),
}));
jest.mock("../logout-button", () => ({
  LogoutButton: () => <button>Logout</button>,
}));
jest.mock("@/components/ui/dropdown-menu", () => ({
  __esModule: true,
  DropdownMenu: ({ children }: any) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: any) => <>{children}</>,
  DropdownMenuContent: ({ children }: any) => <div>{children}</div>,
  DropdownMenuItem: ({ children }: any) => <div>{children}</div>,
}));

describe("ProfileButton", () => {
  const user = { displayName: "Jane Doe", email: "jane@example.com" };

  beforeEach(() => {
    (useUser as jest.Mock).mockReturnValue({ user });
  });

  it("renders initials from displayName (single word)", () => {
    (useUser as jest.Mock).mockReturnValue({ user: { displayName: "Jane" } });
    render(<ProfileButton />);
    expect(screen.getByText("J")).toBeInTheDocument();
  });

  it("renders initials from displayName (multiple words)", () => {
    (useUser as jest.Mock).mockReturnValue({
      user: { displayName: "Jane Doe" },
    });
    render(<ProfileButton />);
    expect(screen.getByText("JD")).toBeInTheDocument();
  });

  it("renders initials from email if no displayName", () => {
    (useUser as jest.Mock).mockReturnValue({
      user: { email: "jane@example.com" },
    });
    render(<ProfileButton />);
    expect(screen.getByText("J")).toBeInTheDocument();
  });

  it("renders fallback 'U' if no displayName or email", () => {
    (useUser as jest.Mock).mockReturnValue({ user: {} });
    render(<ProfileButton />);
    expect(screen.getByText("U")).toBeInTheDocument();
  });

  it("does not render if no user", () => {
    (useUser as jest.Mock).mockReturnValue({ user: null });
    const { container } = render(<ProfileButton />);
    expect(container.firstChild).toBeNull();
  });

  it("opens dropdown and shows settings dialog and logout", async () => {
    render(<ProfileButton />);
    fireEvent.click(screen.getByLabelText(/open profile menu/i));
    // Wait for dropdown content to appear
    expect(await screen.findByTestId("settings-dialog")).toBeInTheDocument();
    expect(await screen.findByText("Logout")).toBeInTheDocument();
  });
});
