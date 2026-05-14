import { validateEventDateTime } from "../event-utils";

describe("event-utils", () => {
  describe("validateEventDateTime", () => {
    it("returns valid for future date/time", () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);

      const dateStr = futureDate.toISOString().split("T")[0];
      const timeStr = "14:00";

      const result = validateEventDateTime(dateStr, timeStr);

      expect(result).toEqual({
        isValid: true,
      });
    });
  });
});
