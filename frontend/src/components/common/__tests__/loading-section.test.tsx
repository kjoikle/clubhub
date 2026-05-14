import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import LoadingSection from "../loading-section";

describe("LoadingSection", () => {
  it("renders spinner and loading message with item", () => {
    render(<LoadingSection loadingItem="Alums" />);

    expect(screen.getByText(/Loading Alums/i)).toBeInTheDocument();
    // Loader2 renders an svg with animate-spin class
    const spinner = document.querySelector("svg.animate-spin");
    expect(spinner).toBeTruthy();
  });

  it("renders default message when no item provided", () => {
    render(<LoadingSection />);
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });
});
