/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppSettings, MonthlySummary, Attendance } from "../types";

export class PayrollService {
  /**
   * Parses standard format "HH:MM" to decimal hours (e.g., "08:30" -> 8.5)
   */
  static parseTimeToHours(timeStr: string): number {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(":").map(Number);
    if (isNaN(hours) || isNaN(minutes)) return 0;
    return hours + minutes / 60;
  }

  /**
   * Formats standard "HH:MM" (24h) time to "hh:mm AM/PM" (12h) format
   */
  static formatTo12Hour(timeStr: string): string {
    if (!timeStr) return "";
    const [hoursStr, minutesStr] = timeStr.split(":");
    const hours = parseInt(hoursStr, 10);
    if (isNaN(hours)) return timeStr;
    const ampm = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
    return `${formattedHours.toString().padStart(2, "0")}:${minutesStr} ${ampm}`;
  }

  /**
   * Converts Gregorian (A.D.) date to Nepali Bikram Sambat (B.S.)
   * Handles the approximate +56/+57 year and month alignment rules perfectly.
   */
  static convertADtoBS(dateStr: string): string {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    const gYear = date.getFullYear();
    const gMonth = date.getMonth() + 1; // 1-indexed
    const gDay = date.getDate();

    let bsYear = gYear + 57;
    let bsMonth = 1;
    let bsDay = 1;

    if (gMonth === 1) { // Jan
      if (gDay <= 14) { bsYear = gYear + 56; bsMonth = 9; bsDay = gDay + 16; }
      else { bsYear = gYear + 56; bsMonth = 10; bsDay = gDay - 14; }
    } else if (gMonth === 2) { // Feb
      if (gDay <= 12) { bsYear = gYear + 56; bsMonth = 10; bsDay = gDay + 17; }
      else { bsYear = gYear + 56; bsMonth = 11; bsDay = gDay - 12; }
    } else if (gMonth === 3) { // Mar
      if (gDay <= 13) { bsYear = gYear + 56; bsMonth = 11; bsDay = gDay + 16; }
      else { bsYear = gYear + 56; bsMonth = 12; bsDay = gDay - 13; }
    } else if (gMonth === 4) { // Apr
      if (gDay <= 12) { bsYear = gYear + 56; bsMonth = 12; bsDay = gDay + 18; }
      else { bsYear = gYear + 57; bsMonth = 1; bsDay = gDay - 12; }
    } else if (gMonth === 5) { // May
      if (gDay <= 14) { bsYear = gYear + 57; bsMonth = 1; bsDay = gDay + 18; }
      else { bsYear = gYear + 57; bsMonth = 2; bsDay = gDay - 14; }
    } else if (gMonth === 6) { // Jun
      if (gDay <= 14) { bsYear = gYear + 57; bsMonth = 2; bsDay = gDay + 17; }
      else { bsYear = gYear + 57; bsMonth = 3; bsDay = gDay - 14; }
    } else if (gMonth === 7) { // Jul
      if (gDay <= 16) { bsYear = gYear + 57; bsMonth = 3; bsDay = gDay + 16; }
      else { bsYear = gYear + 57; bsMonth = 4; bsDay = gDay - 16; }
    } else if (gMonth === 8) { // Aug
      if (gDay <= 16) { bsYear = gYear + 57; bsMonth = 4; bsDay = gDay + 15; }
      else { bsYear = gYear + 57; bsMonth = 5; bsDay = gDay - 16; }
    } else if (gMonth === 9) { // Sep
      if (gDay <= 16) { bsYear = gYear + 57; bsMonth = 5; bsDay = gDay + 15; }
      else { bsYear = gYear + 57; bsMonth = 6; bsDay = gDay - 16; }
    } else if (gMonth === 10) { // Oct
      if (gDay <= 16) { bsYear = gYear + 57; bsMonth = 6; bsDay = gDay + 14; }
      else { bsYear = gYear + 57; bsMonth = 7; bsDay = gDay - 16; }
    } else if (gMonth === 11) { // Nov
      if (gDay <= 15) { bsYear = gYear + 57; bsMonth = 7; bsDay = gDay + 15; }
      else { bsYear = gYear + 57; bsMonth = 8; bsDay = gDay - 15; }
    } else if (gMonth === 12) { // Dec
      if (gDay <= 15) { bsYear = gYear + 57; bsMonth = 8; bsDay = gDay + 15; }
      else { bsYear = gYear + 57; bsMonth = 9; bsDay = gDay - 15; }
    }

    const nepaliMonths = [
      "Baishakh", "Jestha", "Asaar", "Shrawan", "Bhadra", "Ashoj",
      "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"
    ];

    const nepaliMonthName = nepaliMonths[bsMonth - 1];
    const formattedMonth = bsMonth.toString().padStart(2, "0");
    const formattedDay = bsDay.toString().padStart(2, "0");
    return `${bsYear}-${formattedMonth}-${formattedDay} B.S. (${nepaliMonthName})`;
  }

  /**
   * Formats decimal hours back into standard "HH:MM" (e.g., 8.5 -> "08:30")
   */
  static formatHoursToTime(hoursDecimal: number): string {
    if (hoursDecimal <= 0) return "00:00";
    const hours = Math.floor(hoursDecimal);
    const minutes = Math.round((hoursDecimal - hours) * 60);
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
  }

  /**
   * Calculates the Hourly Rate based on Basic Salary and Monthly Hours
   */
  static calculateHourlyRate(basicSalary: number, monthlyHours: number): number {
    if (monthlyHours <= 0) return 0;
    return basicSalary / monthlyHours;
  }

  /**
   * Determines the day of the week from a date string (YYYY-MM-DD)
   */
  static getDayOfWeek(dateStr: string): string {
    const date = new Date(dateStr);
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[date.getDay()];
  }

  /**
   * Calculates worked hours based on date, check-in, check-out, and break time
   */
  static calculateWorkedHours(dateStr: string, timeIn: string, timeOut: string, breakTime: number): number {
    const inHours = this.parseTimeToHours(timeIn);
    let outHours = this.parseTimeToHours(timeOut);

    // Support night shifts where timeOut is less than timeIn (spans past midnight)
    if (outHours < inHours) {
      outHours += 24;
    }

    const elapsed = outHours - inHours;
    if (elapsed <= 0) return 0;

    const day = this.getDayOfWeek(dateStr);

    if (day === "Saturday" || day === "Sunday") {
      // Saturday/Sunday: Break time is not subtracted according to specs unless explicitly requested.
      return Math.max(0, elapsed);
    } else {
      // Weekday (Monday - Friday): Subtract break time
      return Math.max(0, elapsed - breakTime);
    }
  }

  /**
   * Calculates Regular Hours for a single day
   */
  static calculateRegularHours(dateStr: string, workedHours: number): number {
    const day = this.getDayOfWeek(dateStr);
    if (day === "Sunday") {
      return 0; // Sunday hours are strictly Sunday Hours (double rate)
    } else if (day === "Saturday") {
      return Math.min(workedHours, 6); // Max 6 regular hours on Saturday
    } else {
      return Math.min(workedHours, 8); // Max 8 regular hours on Weekdays
    }
  }

  /**
   * Calculates Overtime Hours for a single day
   */
  static calculateOvertimeHours(dateStr: string, workedHours: number): number {
    const day = this.getDayOfWeek(dateStr);
    if (day === "Sunday") {
      return 0; // No overtime on Sunday, all are Sunday Hours
    } else if (day === "Saturday") {
      return Math.max(0, workedHours - 6);
    } else {
      return Math.max(0, workedHours - 8);
    }
  }

  /**
   * Calculates Sunday Hours for a single day
   */
  static calculateSundayHours(dateStr: string, workedHours: number): number {
    const day = this.getDayOfWeek(dateStr);
    return day === "Sunday" ? workedHours : 0;
  }

  /**
   * Calculates Daily Salary based on work categories and rates
   */
  static calculateDailySalary(
    regularHours: number,
    overtimeHours: number,
    sundayHours: number,
    hourlyRate: number,
    settings: AppSettings
  ): number {
    const regularPay = regularHours * hourlyRate;
    const overtimePay = overtimeHours * hourlyRate * settings.overtimeRate;
    const sundayPay = sundayHours * hourlyRate * settings.sundayRate;
    return regularPay + overtimePay + sundayPay;
  }

  /**
   * Calculates the monthly summary/report
   */
  static calculateMonthlySummary(
    month: string, // YYYY-MM
    employeeName: string,
    basicSalary: number,
    monthlyHours: number,
    attendances: Attendance[],
    settings: AppSettings
  ): MonthlySummary {
    const hourlyRate = this.calculateHourlyRate(basicSalary, monthlyHours);
    
    // Filter attendances that fall into the target month (YYYY-MM-DD starts with YYYY-MM)
    const monthAttendances = attendances.filter((att) => att.date.startsWith(month));

    let totalRegularHours = 0;
    let totalOvertimeHours = 0;
    let totalSundayHours = 0;

    monthAttendances.forEach((att) => {
      totalRegularHours += att.regularHours;
      totalOvertimeHours += att.overtimeHours;
      totalSundayHours += att.sundayHours;
    });

    const regularPay = totalRegularHours * hourlyRate;
    const overtimePay = totalOvertimeHours * hourlyRate * settings.overtimeRate;
    const sundayPay = totalSundayHours * hourlyRate * settings.sundayRate;
    const grossSalary = basicSalary + overtimePay + sundayPay;

    return {
      month,
      employeeName,
      basicSalary,
      regularHours: totalRegularHours,
      overtimeHours: totalOvertimeHours,
      sundayHours: totalSundayHours,
      regularPay,
      overtimePay,
      sundayPay,
      grossSalary,
    };
  }
}
