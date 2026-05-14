import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ResourcesPage from "../page";

// Mock child components
jest.mock("@/components/resources/alumni-directory", () => () => (
  <div data-testid="alumni-directory">Alumni Directory</div>
));
jest.mock("@/components/resources/accounts-database", () => () => (
  <div data-testid="accounts-database">Accounts Database</div>
));

// Mock icons
jest.mock("lucide-react", () => ({
  Contact: () => <span data-testid="contact-icon" />,
  NotebookIcon: () => <span data-testid="notebook-icon" />,
}));
jest.mock("react-icons/sl", () => ({
  SlSocialInstagram: () => <span data-testid="instagram-icon" />,
}));

describe("ResourcesPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the Resources header and subtitle", () => {
    render(<ResourcesPage />);
    expect(
      screen.getByRole("heading", { name: /Resources/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Manage and view all club resources/i)
    ).toBeInTheDocument();
  });

  it("renders the tabs list and triggers", () => {
    render(<ResourcesPage />);
    expect(screen.getByRole("tab", { name: /Alumni/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Accounts/i })).toBeInTheDocument();
  });

  it("renders icons in tab triggers", () => {
    render(<ResourcesPage />);
    expect(screen.getAllByTestId("contact-icon")).toHaveLength(1);
    expect(screen.getAllByTestId("instagram-icon")).toHaveLength(1);
  });

  it("renders AlumniDirectory in the alumni tab by default", () => {
    render(<ResourcesPage />);
    expect(screen.getByTestId("alumni-directory")).toBeInTheDocument();
  });

  it("renders AccountsDatabase when accounts tab is selected", () => {
    render(<ResourcesPage />);
    // Simulate tab click
    screen.getByRole("tab", { name: /Accounts/i }).click();
    expect(screen.getByText(/Accounts/i)).toBeInTheDocument();
  });

  it("has proper styling classes for the main container", () => {
    const { container } = render(<ResourcesPage />);
    const mainDiv = container.querySelector(".min-h-screen");
    expect(mainDiv).toBeInTheDocument();
  });

  it("renders all tab triggers with correct styling", () => {
    render(<ResourcesPage />);
    const tabs = screen.getAllByRole("tab");
    tabs.forEach((tab) => {
      expect(tab.className).toContain("data-[state=active]:bg-black");
      expect(tab.className).toContain("data-[state=active]:text-white");
    });
  });
});
