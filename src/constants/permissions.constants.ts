// src/constants/permissions.constants.ts

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",

  ORGANIZATION_VIEW: "organization.view",
  ORGANIZATION_MANAGE: "organization.manage",

  EMPLOYEE_VIEW: "employee.view",
  EMPLOYEE_CREATE: "employee.create",
  EMPLOYEE_UPDATE: "employee.update",
  EMPLOYEE_DELETE: "employee.delete",

  DEPARTMENT_VIEW: "department.view",
  DEPARTMENT_MANAGE: "department.manage",

  DESIGNATION_VIEW: "designation.view",
  DESIGNATION_MANAGE: "designation.manage",

  ATTENDANCE_VIEW_SELF: "attendance.view_self",
  ATTENDANCE_VIEW_ALL: "attendance.view_all",
  ATTENDANCE_MANAGE: "attendance.manage",

  LEAVE_VIEW_SELF: "leave.view_self",
  LEAVE_CREATE: "leave.create",
  LEAVE_APPROVE: "leave.approve",

  PAYROLL_VIEW_SELF: "payroll.view_self",
  PAYROLL_VIEW_ALL: "payroll.view_all",
  PAYROLL_MANAGE: "payroll.manage",

  DOCUMENT_VIEW: "document.view",
  DOCUMENT_MANAGE: "document.manage",

  REPORT_VIEW: "report.view",

  AUDITLOG_VIEW: "auditlog.view",

  SETTINGS_MANAGE: "settings.manage",
} as const;

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
