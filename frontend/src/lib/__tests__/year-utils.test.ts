import {
  isValidYearString,
  academicYearForDate,
  getCurrentAcademicYear,
  getAcademicYearsList,
} from "../year-utils";

describe("year-utils", () => {
  describe("isValidYearString", () => {
    it("returns true for valid year strings", () => {
      expect(isValidYearString("2024-2025")).toBe(true);
      expect(isValidYearString("2023-2024")).toBe(true);
      expect(isValidYearString("2025-2026")).toBe(true);
      expect(isValidYearString("2000-2001")).toBe(true);
    });

    it("returns true for valid year strings with whitespace", () => {
      expect(isValidYearString("  2024-2025  ")).toBe(true);
      expect(isValidYearString(" 2023-2024 ")).toBe(true);
    });

    it("returns false for invalid formats", () => {
      expect(isValidYearString("2024")).toBe(false);
      expect(isValidYearString("24-25")).toBe(false);
      expect(isValidYearString("2024-25")).toBe(false);
      expect(isValidYearString("24-2025")).toBe(false);
      expect(isValidYearString("2024/2025")).toBe(false);
      expect(isValidYearString("2024_2025")).toBe(false);
    });

    it("returns false when second year is not first year + 1", () => {
      expect(isValidYearString("2024-2026")).toBe(false);
      expect(isValidYearString("2024-2024")).toBe(false);
      expect(isValidYearString("2024-2023")).toBe(false);
      expect(isValidYearString("2000-2002")).toBe(false);
    });

    it("returns false for empty or invalid strings", () => {
      expect(isValidYearString("")).toBe(false);
      expect(isValidYearString("   ")).toBe(false);
      expect(isValidYearString("invalid")).toBe(false);
      expect(isValidYearString("2024-")).toBe(false);
      expect(isValidYearString("-2025")).toBe(false);
    });

    it("returns false for non-string inputs", () => {
      // @ts-expect-error Testing invalid input
      expect(isValidYearString(null)).toBe(false);
      // @ts-expect-error Testing invalid input
      expect(isValidYearString(undefined)).toBe(false);
      // @ts-expect-error Testing invalid input
      expect(isValidYearString(2024)).toBe(false);
      // @ts-expect-error Testing invalid input
      expect(isValidYearString({})).toBe(false);
    });

    it("handles edge cases with 4-digit year boundaries", () => {
      // The regex requires exactly 4 digits, so 5-digit years are invalid
      expect(isValidYearString("9999-10000")).toBe(false);
      expect(isValidYearString("10000-10001")).toBe(false);

      // But this is valid (both 4 digits, second = first + 1)
      expect(isValidYearString("9998-9999")).toBe(true);
    });
  });

  describe("academicYearForDate", () => {
    it("returns correct year for dates on or after August 1", () => {
      // August 1, 2024 - start of 2024-2025
      expect(academicYearForDate(new Date(2024, 7, 1))).toBe("2024-2025");

      // September 15, 2024 - during 2024-2025
      expect(academicYearForDate(new Date(2024, 8, 15))).toBe("2024-2025");

      // December 31, 2024 - during 2024-2025
      expect(academicYearForDate(new Date(2024, 11, 31))).toBe("2024-2025");

      // January 1, 2025 - still 2024-2025
      expect(academicYearForDate(new Date(2025, 0, 1))).toBe("2024-2025");
    });

    it("returns correct year for dates before August 1", () => {
      // July 31, 2024 - end of 2023-2024
      expect(academicYearForDate(new Date(2024, 6, 31))).toBe("2023-2024");

      // May 15, 2024 - during 2023-2024
      expect(academicYearForDate(new Date(2024, 4, 15))).toBe("2023-2024");

      // January 1, 2024 - during 2023-2024
      expect(academicYearForDate(new Date(2024, 0, 1))).toBe("2023-2024");
    });

    it("handles boundary date correctly (exactly August 1)", () => {
      // August 1, 2023 at midnight
      expect(academicYearForDate(new Date(2023, 7, 1, 0, 0, 0))).toBe("2023-2024");

      // August 1, 2024 at 11:59 PM
      expect(academicYearForDate(new Date(2024, 7, 1, 23, 59, 59))).toBe("2024-2025");
    });

    it("handles dates across multiple years", () => {
      expect(academicYearForDate(new Date(2020, 8, 1))).toBe("2020-2021");
      expect(academicYearForDate(new Date(2021, 8, 1))).toBe("2021-2022");
      expect(academicYearForDate(new Date(2022, 8, 1))).toBe("2022-2023");
      expect(academicYearForDate(new Date(2023, 8, 1))).toBe("2023-2024");
    });

    it("handles leap year dates correctly", () => {
      // February 29, 2024 (leap year) - during 2023-2024
      expect(academicYearForDate(new Date(2024, 1, 29))).toBe("2023-2024");

      // February 28, 2023 (non-leap year) - during 2022-2023
      expect(academicYearForDate(new Date(2023, 1, 28))).toBe("2022-2023");
    });

    it("handles edge cases with very old and future dates", () => {
      expect(academicYearForDate(new Date(1900, 8, 1))).toBe("1900-1901");
      expect(academicYearForDate(new Date(2100, 8, 1))).toBe("2100-2101");
    });
  });

  describe("getCurrentAcademicYear", () => {
    beforeEach(() => {
      // Reset any mocks before each test
      jest.restoreAllMocks();
    });

    it("returns current academic year based on today's date (after Aug 1)", () => {
      // Mock Date to return September 15, 2024
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2024, 8, 15));

      expect(getCurrentAcademicYear()).toBe("2024-2025");

      jest.useRealTimers();
    });

    it("returns current academic year based on today's date (before Aug 1)", () => {
      // Mock Date to return May 15, 2024
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2024, 4, 15));

      expect(getCurrentAcademicYear()).toBe("2023-2024");

      jest.useRealTimers();
    });

    it("returns current academic year for exact boundary date", () => {
      // Mock Date to return August 1, 2024
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2024, 7, 1));

      expect(getCurrentAcademicYear()).toBe("2024-2025");

      jest.useRealTimers();
    });

    it("returns a valid year string format", () => {
      const result = getCurrentAcademicYear();
      expect(isValidYearString(result)).toBe(true);
    });
  });

  describe("getAcademicYearsList", () => {
    beforeEach(() => {
      jest.restoreAllMocks();
    });

    it("returns list from START_YEAR to current year in descending order", () => {
      // Mock current date to be in 2024-2025 academic year
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2024, 8, 15)); // September 15, 2024

      const result = getAcademicYearsList();

      expect(result).toEqual(["2024-2025", "2023-2024"]);

      jest.useRealTimers();
    });

    it("returns list with multiple years", () => {
      // Mock current date to be in 2026-2027 academic year
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 8, 15)); // September 15, 2026

      const result = getAcademicYearsList();

      expect(result).toEqual([
        "2026-2027",
        "2025-2026",
        "2024-2025",
        "2023-2024",
      ]);

      jest.useRealTimers();
    });

    it("returns single year when current year equals START_YEAR", () => {
      // Mock current date to be in 2023-2024 academic year (the START_YEAR)
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2023, 8, 15)); // September 15, 2023

      const result = getAcademicYearsList();

      expect(result).toEqual(["2023-2024"]);

      jest.useRealTimers();
    });

    it("returns empty array when current year is before START_YEAR", () => {
      // Mock current date to be in 2022-2023 academic year (before START_YEAR)
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2022, 8, 15)); // September 15, 2022

      const result = getAcademicYearsList();

      expect(result).toEqual([]);

      jest.useRealTimers();
    });

    it("all returned years are valid year strings", () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2025, 8, 15));

      const result = getAcademicYearsList();

      result.forEach((yearStr) => {
        expect(isValidYearString(yearStr)).toBe(true);
      });

      jest.useRealTimers();
    });

    it("returns years in descending order (most recent first)", () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2025, 8, 15));

      const result = getAcademicYearsList();

      // Check that each year is less than the previous one
      for (let i = 1; i < result.length; i++) {
        const prevYear = parseInt(result[i - 1].split("-")[0], 10);
        const currYear = parseInt(result[i].split("-")[0], 10);
        expect(prevYear).toBeGreaterThan(currYear);
      }

      jest.useRealTimers();
    });

    it("handles dates at year boundaries correctly", () => {
      // Test at the boundary of academic years
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2024, 7, 1)); // August 1, 2024 - start of 2024-2025

      const result = getAcademicYearsList();

      expect(result).toContain("2024-2025");
      expect(result[0]).toBe("2024-2025");

      jest.useRealTimers();
    });
  });
});
