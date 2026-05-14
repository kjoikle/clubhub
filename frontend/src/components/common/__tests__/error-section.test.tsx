import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ErrorSection from "../error-section";

describe("ErrorSection", () => {
  it("renders error message, section name and optional image", () => {
    const img = <div data-testid="img">ICON</div>;
    render(
      <ErrorSection error="Boom" section_name="Alumni" image_component={img} />
    );

    expect(screen.getByText("Error Loading Alumni")).toBeInTheDocument();
    expect(screen.getByText("Boom")).toBeInTheDocument();
    expect(screen.getByTestId("img")).toBeInTheDocument();
  });

  it("renders without props gracefully", () => {
    render(<ErrorSection />);
    // Should still render wrapper; message will show 'Error Loading undefined'
    expect(screen.getByText(/Error Loading/i)).toBeInTheDocument();
  });
});
