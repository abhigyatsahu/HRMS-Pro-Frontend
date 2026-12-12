import assert from "node:assert/strict";
import test from "node:test";

import { API_ENDPOINTS } from "../src/api/endpoints.ts";
import { PERMISSIONS } from "../src/constants/permissions.constants.ts";
import { formatCurrency } from "../src/utils/format/currency.util.ts";
import {
  formatDecimal,
  formatNumber,
  formatPercentage,
} from "../src/utils/format/number.util.ts";

test("API_ENDPOINTS align with Django backend versioned and unversioned routes", () => {
  assert.equal(API_ENDPOINTS.ORGANIZATIONS.LIST, "/v1/organizations/");
  assert.equal(API_ENDPOINTS.DEPARTMENTS.LIST, "/v1/departments/");
  assert.equal(API_ENDPOINTS.DESIGNATIONS.LIST, "/v1/designations/");
  assert.equal(API_ENDPOINTS.EMPLOYEES.LIST, "/employees/");
  assert.equal(API_ENDPOINTS.ATTENDANCE.SHIFTS, "/attendance/shifts/");
  assert.equal(API_ENDPOINTS.PAYROLL.PERIODS, "/payroll/periods/");
  assert.equal(
    API_ENDPOINTS.PAYROLL.PAYSLIP_DOWNLOAD("abc"),
    "/payroll/payslips/abc/download/"
  );
  assert.equal(API_ENDPOINTS.DOCUMENTS.LIST, "/documents/");
  assert.equal(API_ENDPOINTS.AUDIT_LOGS.LIST, "/audit-logs/");
  assert.equal(
    API_ENDPOINTS.REPORTS.EMPLOYEES_DIRECTORY,
    "/reports/employees/directory/"
  );
  assert.equal(
    API_ENDPOINTS.REPORTS.PAYROLL_SUMMARY,
    "/reports/payroll/monthly-summary/"
  );
  assert.equal(
    API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT,
    "/notifications/unread-count/"
  );
});

test("number and currency formatting utilities handle valid and empty inputs", () => {
  assert.equal(formatNumber(12500), "12,500");
  assert.equal(formatNumber(null), "0");
  assert.equal(formatDecimal("123.4"), "123.40");
  assert.equal(formatPercentage(95.25, 1), "95.3%");
  assert.ok(formatCurrency(5000, "INR").includes("5,000"));
});

test("permissions constants expose distinct permission keys", () => {
  const values = Object.values(PERMISSIONS);
  assert.equal(new Set(values).size, values.length);
  assert.ok(values.includes("auditlog.view"));
  assert.ok(values.includes("payroll.manage"));
});
