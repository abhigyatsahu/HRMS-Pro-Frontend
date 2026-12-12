// src/lib/react-query/queryKeys.ts

export const QUERY_KEYS = {
  auth: {
    all: ["auth"] as const,
    user: ["auth", "user"] as const,
    users: ["auth", "users"] as const,
  },
  dashboard: {
    stats: ["dashboard", "stats"] as const,
    trends: ["dashboard", "trends"] as const,
  },
  organizations: {
    all: ["organizations"] as const,
    branches: ["organizations", "branches"] as const,
  },
  departments: {
    all: ["departments"] as const,
  },
  designations: {
    all: ["designations"] as const,
  },
  employees: {
    all: ["employees"] as const,
  },
  attendance: {
    all: ["attendance"] as const,
    shifts: ["attendance", "shifts"] as const,
    holidays: ["attendance", "holidays"] as const,
    config: ["attendance", "config"] as const,
  },
  leaves: {
    all: ["leaves"] as const,
  },
  payroll: {
    structures: ["payroll", "structures"] as const,
    salaries: ["payroll", "salaries"] as const,
    periods: ["payroll", "periods"] as const,
    records: ["payroll", "records"] as const,
    payslips: ["payroll", "payslips"] as const,
  },
  reports: {
    all: ["reports"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    unreadCount: ["notifications", "unreadCount"] as const,
  },
  documents: {
    all: ["documents"] as const,
  },
  auditLogs: {
    all: ["auditLogs"] as const,
  },
} as const;
