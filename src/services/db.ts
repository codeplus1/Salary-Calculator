/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Employee, Attendance, AppSettings } from "../types";

const KEYS = {
  SETTINGS: "payroll_app_settings",
  EMPLOYEES: "payroll_app_employees",
  ATTENDANCE: "payroll_app_attendance",
};

const DEFAULT_SETTINGS: AppSettings = {
  basicSalary: 4500,
  monthlyHours: 176,
  breakTime: 1.0,
  overtimeRate: 1.5,
  sundayRate: 2.0,
  currency: "$",
};

const DEFAULT_EMPLOYEE: Employee = {
  id: "emp-1",
  name: "John Doe",
  basicSalary: 4500,
  monthlyHours: 176,
};

// Seed initial attendance to make the dashboard look highly realistic and functional on first load
const SEED_ATTENDANCE: Attendance[] = [
  {
    id: "att-1",
    employeeId: "emp-1",
    date: "2026-07-06", // Monday
    dayOfWeek: "Monday",
    timeIn: "08:30",
    timeOut: "17:30",
    breakTime: 1.0,
    workedHours: 8.0,
    regularHours: 8.0,
    overtimeHours: 0.0,
    sundayHours: 0.0,
    dailySalary: 204.56,
  },
  {
    id: "att-2",
    employeeId: "emp-1",
    date: "2026-07-07", // Tuesday
    dayOfWeek: "Tuesday",
    timeIn: "08:00",
    timeOut: "19:30",
    breakTime: 1.0,
    workedHours: 10.5,
    regularHours: 8.0,
    overtimeHours: 2.5,
    sundayHours: 0.0,
    dailySalary: 300.44,
  },
  {
    id: "att-3",
    employeeId: "emp-1",
    date: "2026-07-08", // Wednesday
    dayOfWeek: "Wednesday",
    timeIn: "08:30",
    timeOut: "17:30",
    breakTime: 1.0,
    workedHours: 8.0,
    regularHours: 8.0,
    overtimeHours: 0.0,
    sundayHours: 0.0,
    dailySalary: 204.56,
  },
  {
    id: "att-4",
    employeeId: "emp-1",
    date: "2026-07-11", // Saturday (Today!)
    dayOfWeek: "Saturday",
    timeIn: "09:00",
    timeOut: "16:00",
    breakTime: 0.0,
    workedHours: 7.0,
    regularHours: 6.0,
    overtimeHours: 1.0,
    sundayHours: 0.0,
    dailySalary: 191.76,
  },
  {
    id: "att-5",
    employeeId: "emp-1",
    date: "2026-07-05", // Previous Sunday
    dayOfWeek: "Sunday",
    timeIn: "09:00",
    timeOut: "13:00",
    breakTime: 0.0,
    workedHours: 4.0,
    regularHours: 0.0,
    overtimeHours: 0.0,
    sundayHours: 4.0,
    dailySalary: 204.56,
  }
];

export class DBService {
  // --- Settings CRUD ---
  static getSettings(): AppSettings {
    const data = localStorage.getItem(KEYS.SETTINGS);
    if (!data) {
      this.saveSettings(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    try {
      return JSON.parse(data);
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  static saveSettings(settings: AppSettings): void {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    
    // Auto-update default employee's base rates when settings change,
    // keeping the database sync clean and expected.
    const employees = this.getEmployees();
    const defaultEmp = employees.find(e => e.id === "emp-1");
    if (defaultEmp) {
      defaultEmp.basicSalary = settings.basicSalary;
      defaultEmp.monthlyHours = settings.monthlyHours;
      this.saveEmployee(defaultEmp);
    }
  }

  // --- Employee CRUD ---
  static getEmployees(): Employee[] {
    const data = localStorage.getItem(KEYS.EMPLOYEES);
    if (!data) {
      this.saveEmployees([DEFAULT_EMPLOYEE]);
      return [DEFAULT_EMPLOYEE];
    }
    try {
      const parsed = JSON.parse(data);
      return parsed.length ? parsed : [DEFAULT_EMPLOYEE];
    } catch {
      return [DEFAULT_EMPLOYEE];
    }
  }

  static saveEmployees(employees: Employee[]): void {
    localStorage.setItem(KEYS.EMPLOYEES, JSON.stringify(employees));
  }

  static saveEmployee(employee: Employee): void {
    const employees = this.getEmployees();
    const index = employees.findIndex((e) => e.id === employee.id);
    if (index >= 0) {
      employees[index] = employee;
    } else {
      employees.push(employee);
    }
    this.saveEmployees(employees);
  }

  static deleteEmployee(id: string): void {
    const employees = this.getEmployees().filter((e) => e.id !== id);
    this.saveEmployees(employees);
  }

  // --- Attendance CRUD ---
  static getAttendances(): Attendance[] {
    const data = localStorage.getItem(KEYS.ATTENDANCE);
    if (!data) {
      this.saveAttendances(SEED_ATTENDANCE);
      return SEED_ATTENDANCE;
    }
    try {
      return JSON.parse(data);
    } catch {
      return SEED_ATTENDANCE;
    }
  }

  static saveAttendances(attendances: Attendance[]): void {
    localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(attendances));
  }

  static saveAttendance(attendance: Attendance): void {
    const attendances = this.getAttendances();
    const index = attendances.findIndex((a) => a.id === attendance.id);
    if (index >= 0) {
      attendances[index] = attendance;
    } else {
      attendances.push(attendance);
    }
    // Sort chronologically
    attendances.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    this.saveAttendances(attendances);
  }

  static deleteAttendance(id: string): void {
    const attendances = this.getAttendances().filter((a) => a.id !== id);
    this.saveAttendances(attendances);
  }
}
