import { describe, expect, it } from "vitest";
import { cn, explorerUrl, formatBytes, formatDate, shortSignature } from "@/lib/utils";

describe("ui utilities", () => {
  it("merges class names and removes conflicts", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-sm", false && "hidden", "font-bold")).toBe("text-sm font-bold");
  });

  it("formats dates in Spanish", () => {
    expect(formatDate("2026-01-15T00:00:00.000Z")).toContain("2026");
    expect(formatDate(null)).toBe("—");
    expect(formatDate("not-a-date")).toBe("—");
  });

  it("shortens signatures for display", () => {
    expect(shortSignature("abcdefghijklmnop", 4)).toBe("abcd…mnop");
    expect(shortSignature(null)).toBe("—");
  });

  it("formats byte sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
  });

  it("builds explorer links only for real networks", () => {
    expect(explorerUrl("sig", "devnet")).toContain("cluster=devnet");
    expect(explorerUrl("sig", "mainnet-beta")).not.toContain("cluster");
    expect(explorerUrl("sig", "simulated")).toBeNull();
  });
});
