import { describe, expect, it } from "vitest";
import { formatTagLabel } from "@/lib/format-tag-label";

describe("formatTagLabel", () => {
  it("uppercases slugs and replaces separators with underscores", () => {
    expect(formatTagLabel("coding_agent")).toBe("CODING_AGENT");
    expect(formatTagLabel("subscription_plus_usage")).toBe(
      "SUBSCRIPTION_PLUS_USAGE",
    );
  });

  it("normalizes human-readable labels", () => {
    expect(formatTagLabel("Hosted")).toBe("HOSTED");
    expect(formatTagLabel("Private beta")).toBe("PRIVATE_BETA");
    expect(formatTagLabel("Open source")).toBe("OPEN_SOURCE");
    expect(formatTagLabel("pre-launch")).toBe("PRE_LAUNCH");
  });

  it("collapses duplicate underscores and trims edges", () => {
    expect(formatTagLabel("  Firecracker   microVM  ")).toBe(
      "FIRECRACKER_MICROVM",
    );
    expect(formatTagLabel("a__b")).toBe("A_B");
  });

  it("normalizes slashes and punctuation in compound labels", () => {
    expect(formatTagLabel("MicroVM / hardware VM")).toBe(
      "MICROVM_HARDWARE_VM",
    );
    expect(formatTagLabel("Desktop / computer-use")).toBe(
      "DESKTOP_COMPUTER_USE",
    );
  });
});