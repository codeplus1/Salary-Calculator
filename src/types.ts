/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Employee {
  id: string;
  name: string;
  basicSalary: number;
  monthlyHours: number;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: string; // e.g., "Monday"
  timeIn: string; // HH:MM
  timeOut: string; // HH:MM
  breakTime: number; // in hours, e.g., 1.0
  workedHours: number;
  regularHours: number;
  overtimeHours: number;
  sundayHours: number;
  dailySalary: number;
}

export interface AppSettings {
  basicSalary: number;
  monthlyHours: number;
  breakTime: number; // default break time in hours
  overtimeRate: number; // e.g., 1.5
  sundayRate: number; // e.g., 2.0
  currency: string; // e.g., "$", "₹", "€"
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  employeeName: string;
  basicSalary: number;
  regularHours: number;
  overtimeHours: number;
  sundayHours: number;
  regularPay: number;
  overtimePay: number;
  sundayPay: number;
  grossSalary: number;
}
