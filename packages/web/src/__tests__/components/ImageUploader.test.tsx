import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { ImageUploader } from "../../components/shared/ImageUploader";

describe("ImageUploader", () => {
  it("renders the drop zone", () => {
    render(<ImageUploader onChange={vi.fn()} />);
    expect(screen.getByLabelText("Upload images")).toBeDefined();
    expect(screen.getByText(/Drop images here/)).toBeDefined();
  });

  it("calls onChange with base64 after file selection", async () => {
    const onChange = vi.fn();
    render(<ImageUploader onChange={onChange} />);

    // Create a small test image file
    const blob = new Blob(["pixel-data"], { type: "image/png" });
    const file = new File([blob], "test.png", { type: "image/png" });

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;

    // Simulate file selection
    Object.defineProperty(input, "files", { value: [file] });
    fireEvent.change(input);

    // Wait for async FileReader
    await vi.waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    expect(onChange).toHaveBeenCalledWith(
      expect.arrayContaining([expect.stringContaining("data:")]),
    );
  });

  it("shows error when max images exceeded", async () => {
    const onChange = vi.fn();
    render(<ImageUploader onChange={onChange} maxImages={1} />);

    const blob = new Blob(["px"], { type: "image/png" });
    const file1 = new File([blob], "a.png", { type: "image/png" });
    const file2 = new File([blob], "b.png", { type: "image/png" });

    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;

    // First file — configurable so we can reassign later
    Object.defineProperty(input, "files", {
      value: [file1],
      configurable: true,
    });
    fireEvent.change(input);

    await vi.waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    // Second file — should show error
    Object.defineProperty(input, "files", {
      value: [file2],
      configurable: true,
    });
    fireEvent.change(input);

    await vi.waitFor(() => {
      expect(screen.getByText(/Maximum 1 images/)).toBeDefined();
    });
  });
});
