// src/constants/permissions.constants.ts

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",

  EMPLOYEE_VIEW: "employee.view",
  EMPLOYEE_CREATE: "employee.create",
  EMPLOYEE_UPDATE: "employee.update",
  EMPLOYEE_DELETE: "employee.delete",

  DEPARTMENT_VIEW: "department.view",
  DEPARTMENT_MANAGE: "department.manage",

  ATTENDANCE_VIEW_SELF: "attendance.view_self",
  ATTENDANCE_VIEW_ALL: "attendance.view_all",
  ATTENDANCE_MANAGE: "attendance.manage",

  LEAVE_VIEW_SELF: "leave.view_self",
  LEAVE_CREATE: "leave.create",
  LEAVE_APPROVE: "leave.approve",

  PAYROLL_VIEW_SELF: "payroll.view_self",
  PAYROLL_VIEW_ALL: "payroll.view_all",
  PAYROLL_MANAGE: "payroll.manage",

  SETTINGS_MANAGE: "settings.manage",
} as const;

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];