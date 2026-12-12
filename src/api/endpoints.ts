// src/api/endpoints.ts

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login/",
    LOGOUT: "/auth/logout/",
    REFRESH: "/auth/refresh/",
    CSRF: "/auth/csrf/",
    ME: "/auth/me/",
    CHANGE_PASSWORD: "/auth/change-password/",
    USERS: "/auth/users/",
    USER_DETAIL: (uuid: string) => `/auth/users/${uuid}/`,
  },

  DASHBOARD: {
    STATS: "/dashboard/stats/",
  },

  ORGANIZATIONS: {
    LIST: "/v1/organizations/",
    CREATE: "/v1/organizations/",
    DETAILS: (uuid: string) => `/v1/organizations/${uuid}/`,
    ACTIVATE: (uuid: string) => `/v1/organizations/${uuid}/activate/`,
    DEACTIVATE: (uuid: string) => `/v1/organizations/${uuid}/deactivate/`,
    RESTORE: (uuid: string) => `/v1/organizations/${uuid}/restore/`,
    BRANCHES: "/v1/organizations/branches/",
    BRANCH_DETAIL: (uuid: string) => `/v1/organizations/branches/${uuid}/`,
    BRANCH_ACTIVATE: (uuid: string) =>
      `/v1/organizations/branches/${uuid}/activate/`,
    BRANCH_DEACTIVATE: (uuid: string) =>
      `/v1/organizations/branches/${uuid}/deactivate/`,
    BRANCH_RESTORE: (uuid: string) =>
      `/v1/organizations/branches/${uuid}/restore/`,
  },

  DEPARTMENTS: {
    LIST: "/v1/departments/",
    CREATE: "/v1/departments/",
    DETAILS: (uuid: string) => `/v1/departments/${uuid}/`,
    ACTIVATE: (uuid: string) => `/v1/departments/${uuid}/activate/`,
    DEACTIVATE: (uuid: string) => `/v1/departments/${uuid}/deactivate/`,
    RESTORE: (uuid: string) => `/v1/departments/${uuid}/restore/`,
  },

  DESIGNATIONS: {
    LIST: "/v1/designations/",
    CREATE: "/v1/designations/",
    DETAILS: (uuid: string) => `/v1/designations/${uuid}/`,
    ACTIVATE: (uuid: string) => `/v1/designations/${uuid}/activate/`,
    DEACTIVATE: (uuid: string) => `/v1/designations/${uuid}/deactivate/`,
    RESTORE: (uuid: string) => `/v1/designations/${uuid}/restore/`,
  },

  EMPLOYEES: {
    LIST: "/employees/",
    CREATE: "/employees/",
    DETAILS: (uuid: string) => `/employees/${uuid}/`,
    ACTIVATE: (uuid: string) => `/employees/${uuid}/activate/`,
    DEACTIVATE: (uuid: string) => `/employees/${uuid}/deactivate/`,
    RESTORE: (uuid: string) => `/employees/${uuid}/restore/`,
  },

  ATTENDANCE: {
    LIST: "/attendance/",
    DETAIL: (uuid: string) => `/attendance/${uuid}/`,
    RESTORE: (uuid: string) => `/attendance/${uuid}/restore/`,
    CHECK_IN: "/attendance/check-in/",
    CHECK_OUT: "/attendance/check-out/",
    SHIFTS: "/attendance/shifts/",
    SHIFT_DETAIL: (uuid: string) => `/attendance/shifts/${uuid}/`,
    CONFIG: "/attendance/config/",
    CONFIG_DETAIL: (uuid: string) => `/attendance/config/${uuid}/`,
    HOLIDAYS: "/attendance/holidays/",
    HOLIDAY_DETAIL: (uuid: string) => `/attendance/holidays/${uuid}/`,
    DESIGNATION_SHIFTS: "/attendance/designation-shifts/",
    DESIGNATION_SHIFT_DETAIL: (uuid: string) =>
      `/attendance/designation-shifts/${uuid}/`,
    EMPLOYEE_SHIFTS: "/attendance/employee-shifts/",
    EMPLOYEE_SHIFT_DETAIL: (uuid: string) =>
      `/attendance/employee-shifts/${uuid}/`,
  },

  LEAVES: {
    LIST: "/leaves/",
    DETAIL: (uuid: string) => `/leaves/${uuid}/`,
    RESTORE: (uuid: string) => `/leaves/${uuid}/restore/`,
    APPROVE: (uuid: string) => `/leaves/${uuid}/approve/`,
    REJECT: (uuid: string) => `/leaves/${uuid}/reject/`,
    CANCEL: (uuid: string) => `/leaves/${uuid}/cancel/`,
  },

  PAYROLL: {
    SALARY_STRUCTURES: "/payroll/salary-structures/",
    SALARY_STRUCTURE_DETAIL: (uuid: string) =>
      `/payroll/salary-structures/${uuid}/`,
    EMPLOYEE_SALARIES: "/payroll/employee-salaries/",
    EMPLOYEE_SALARY_REVISE: "/payroll/employee-salaries/revise/",
    PERIODS: "/payroll/periods/",
    PERIOD_DETAIL: (uuid: string) => `/payroll/periods/${uuid}/`,
    CALCULATE: (uuid: string) => `/payroll/periods/${uuid}/calculate/`,
    RECALCULATE: (uuid: string) => `/payroll/periods/${uuid}/recalculate/`,
    APPROVE: (uuid: string) => `/payroll/periods/${uuid}/approve/`,
    MARK_PAID: (uuid: string) => `/payroll/periods/${uuid}/mark-paid/`,
    CANCEL: (uuid: string) => `/payroll/periods/${uuid}/cancel/`,
    RECORDS: "/payroll/records/",
    RECORD_DETAIL: (uuid: string) => `/payroll/records/${uuid}/`,
    PAYSLIPS: "/payroll/payslips/",
    PAYSLIP_GENERATE: (uuid: string) => `/payroll/payslips/${uuid}/generate/`,
    PAYSLIP_DETAIL: (uuid: string) => `/payroll/payslips/${uuid}/`,
    PAYSLIP_DOWNLOAD: (uuid: string) => `/payroll/payslips/${uuid}/download/`,
  },

  REPORTS: {
    EMPLOYEES_SUMMARY: "/reports/employees/summary/",
    EMPLOYEES_DIRECTORY: "/reports/employees/directory/",
    EMPLOYEES_BY_DEPARTMENT: "/reports/employees/departments/",
    EMPLOYEES_BY_DESIGNATION: "/reports/employees/designations/",
    EMPLOYEES_BY_BRANCH: "/reports/employees/branches/",
    EMPLOYEES_STATUS: "/reports/employees/employment-status/",
    EMPLOYEES_DEMOGRAPHICS: "/reports/employees/demographics/",
    EMPLOYEES_JOINING: "/reports/employees/new-joiners/",
    ATTENDANCE_DAILY: "/reports/attendance/daily/",
    ATTENDANCE_MONTHLY: "/reports/attendance/monthly/",
    ATTENDANCE_BY_EMPLOYEE: "/reports/attendance/employees/",
    ATTENDANCE_BY_DEPARTMENT: "/reports/attendance/departments/",
    ATTENDANCE_PRESENT_ABSENT: "/reports/attendance/present-absent/",
    ATTENDANCE_LATE: "/reports/attendance/late-arrivals/",
    ATTENDANCE_EARLY_CHECKOUT: "/reports/attendance/early-checkouts/",
    ATTENDANCE_MISSING: "/reports/attendance/missing-punches/",
    ATTENDANCE_BY_SHIFT: "/reports/attendance/shifts/",
    ATTENDANCE_SUMMARY: "/reports/attendance/summary/",
    LEAVES_APPLICATIONS: "/reports/leaves/applications/",
    LEAVES_APPROVED: "/reports/leaves/approved/",
    LEAVES_PENDING: "/reports/leaves/pending/",
    LEAVES_REJECTED: "/reports/leaves/rejected/",
    LEAVES_BY_EMPLOYEE: "/reports/leaves/employees/",
    LEAVES_BY_DEPARTMENT: "/reports/leaves/departments/",
    LEAVES_BY_TYPE: "/reports/leaves/types/",
    LEAVES_UTILIZATION: "/reports/leaves/utilization/",
    LEAVES_SUMMARY: "/reports/leaves/summary/",
    PAYROLL_SUMMARY: "/reports/payroll/monthly-summary/",
    PAYROLL_BY_EMPLOYEE: "/reports/payroll/employees/",
    PAYROLL_BY_DEPARTMENT: "/reports/payroll/departments/",
    PAYROLL_EARNINGS: "/reports/payroll/earnings/",
    PAYROLL_DEDUCTIONS: "/reports/payroll/deductions/",
    PAYROLL_NET_SALARY: "/reports/payroll/net-salary/",
    PAYROLL_PROCESSING_STATUS: "/reports/payroll/processing-status/",
    PAYROLL_HISTORY: "/reports/payroll/history/",
    PAYROLL_PAYSLIPS: "/reports/payroll/payslips/",
    ANALYTICS_DASHBOARD: "/reports/analytics/dashboard/",
    ANALYTICS_TRENDS: "/reports/analytics/trends/",
  },

  NOTIFICATIONS: {
    LIST: "/notifications/",
    UNREAD_COUNT: "/notifications/unread-count/",
    CREATE: "/notifications/create/",
    MARK_ALL_READ: "/notifications/mark-all-read/",
    DETAIL: (uuid: string) => `/notifications/${uuid}/`,
    MARK_READ: (uuid: string) => `/notifications/${uuid}/mark-read/`,
  },

  DOCUMENTS: {
    LIST: "/documents/",
    DETAIL: (uuid: string) => `/documents/${uuid}/`,
    DOWNLOAD: (uuid: string) => `/documents/${uuid}/download/`,
  },

  AUDIT_LOGS: {
    LIST: "/audit-logs/",
  },
} as const;
