import { getTagVariant } from "../event-tag-selector";

describe("getTagVariant", () => {
  it("returns outline when tag is unselected", () => {
    expect(getTagVariant("meeting", [])).toBe("outline");
  });

  it("returns correct variants for selected tags", () => {
    expect(getTagVariant("meeting", ["meeting"])).toBe("secondary");
    expect(getTagVariant("social", ["social"])).toBe("default");
    expect(getTagVariant("workshop", ["workshop"])).toBe("outline");
    expect(getTagVariant("fundraiser", ["fundraiser"])).toBe("destructive");
  });

  it("returns secondary for unhandled tag values", () => {
    expect(getTagVariant("other" as any, ["other"])).toBe("secondary");
  });
});
