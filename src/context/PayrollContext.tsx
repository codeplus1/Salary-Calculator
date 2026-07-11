/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { AppSettings, Employee, Attendance, MonthlySummary } from "../types";
import { DBService } from "../services/db";
import { PayrollService } from "../services/payrollService";

export type AppTab = "dashboard" | "attendance" | "reports" | "settings" | "employees";

interface PayrollContextType {
  settings: AppSettings;
  employees: Employee[];
  attendances: Attendance[];
  selectedEmployee: Employee | undefined;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  selectEmployee: (id: string) => void;
  updateSettings: (newSettings: AppSettings) => void;
  saveEmployee: (emp: Employee) => void;
  deleteEmployee: (id: string) => void;
  saveAttendanceLog: (log: {
    id?: string;
    employeeId: string;
    date: string;
    timeIn: string;
    timeOut: string;
    breakTime: number;
  }) => void;
  deleteAttendanceLog: (id: string) => void;
  getMonthlySummary: (month: string) => MonthlySummary;
}

const PayrollContext = createContext<PayrollContextType | undefined>(undefined);

export function PayrollProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => DBService.getSettings());
  const [employees, setEmployees] = useState<Employee[]>(() => DBService.getEmployees());
  const [attendances, setAttendances] = useState<Attendance[]>(() => DBService.getAttendances());
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("emp-1");
  const [activeTab, setActiveTabState] = useState<AppTab>("dashboard");

  // Reload state from local storage on init or when keys change
  const reloadState = () => {
    setSettings(DBService.getSettings());
    const emps = DBService.getEmployees();
    setEmployees(emps);
    setAttendances(DBService.getAttendances());
    
    // Fallback if current selected employee got deleted
    if (emps.length > 0 && !emps.some((e) => e.id === selectedEmployeeId)) {
      setSelectedEmployeeId(emps[0].id);
    }
  };

  useEffect(() => {
    reloadState();
  }, [selectedEmployeeId]);

  const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId) || employees[0];

  const setActiveTab = (tab: AppTab) => {
    setActiveTabState(tab);
  };

  const selectEmployee = (id: string) => {
    setSelectedEmployeeId(id);
  };

  const updateSettings = (newSettings: AppSettings) => {
    DBService.saveSettings(newSettings);
    reloadState();
  };

  const saveEmployee = (emp: Employee) => {
    DBService.saveEmployee(emp);
    reloadState();
  };

  const deleteEmployee = (id: string) => {
    DBService.deleteEmployee(id);
    reloadState();
  };

  const saveAttendanceLog = (log: {
    id?: string;
    employeeId: string;
    date: string;
    timeIn: string;
    timeOut: string;
    breakTime: number;
  }) => {
    const employee = employees.find((e) => e.id === log.employeeId) || selectedEmployee;
    if (!employee) return;

    // Apply calculations using pure logic from PayrollService
    const hourlyRate = PayrollService.calculateHourlyRate(employee.basicSalary, employee.monthlyHours);
    const dayOfWeek = PayrollService.getDayOfWeek(log.date);
    const workedHours = PayrollService.calculateWorkedHours(log.date, log.timeIn, log.timeOut, log.breakTime);
    const regularHours = PayrollService.calculateRegularHours(log.date, workedHours);
    const overtimeHours = PayrollService.calculateOvertimeHours(log.date, workedHours);
    const sundayHours = PayrollService.calculateSundayHours(log.date, workedHours);
    const dailySalary = PayrollService.calculateDailySalary(
      regularHours,
      overtimeHours,
      sundayHours,
      hourlyRate,
      settings
    );

    const updatedLog: Attendance = {
      id: log.id || `att-${Date.now()}`,
      employeeId: log.employeeId,
      date: log.date,
      dayOfWeek,
      timeIn: log.timeIn,
      timeOut: log.timeOut,
      breakTime: log.breakTime,
      workedHours,
      regularHours,
      overtimeHours,
      sundayHours,
      dailySalary: Number(dailySalary.toFixed(2)),
    };

    DBService.saveAttendance(updatedLog);
    reloadState();
  };

  const deleteAttendanceLog = (id: string) => {
    DBService.deleteAttendance(id);
    reloadState();
  };

  const getMonthlySummary = (month: string): MonthlySummary => {
    const currentEmp = selectedEmployee || { name: "N/A", basicSalary: 0, monthlyHours: 160 };
    return PayrollService.calculateMonthlySummary(
      month,
      currentEmp.name,
      currentEmp.basicSalary,
      currentEmp.monthlyHours,
      attendances.filter(a => a.employeeId === currentEmp.id),
      settings
    );
  };

  return (
    <PayrollContext.Provider
      value={{
        settings,
        employees,
        attendances,
        selectedEmployee,
        activeTab,
        setActiveTab,
        selectEmployee,
        updateSettings,
        saveEmployee,
        deleteEmployee,
        saveAttendanceLog,
        deleteAttendanceLog,
        getMonthlySummary,
      }}
    >
      {children}
    </PayrollContext.Provider>
  );
}

export function usePayroll() {
  const context = useContext(PayrollContext);
  if (!context) {
    throw new Error("usePayroll must be used within a PayrollProvider");
  }
  return context;
}
