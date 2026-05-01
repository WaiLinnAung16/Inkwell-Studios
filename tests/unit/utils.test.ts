import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
  it("merges class names and resolves tailwind conflicts", () => {
    const output = cn("px-2 py-1", "px-4", undefined, false && "hidden");
    expect(output).toBe("py-1 px-4");
  });

  it("handles conditional classes", () => {
    const isActive = true;
    const output = cn("base", isActive && "active", !isActive && "inactive");
    expect(output).toBe("base active");
  });
});
