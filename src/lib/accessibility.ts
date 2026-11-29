/**
 * Accessibility coordinator details for the accessibility statement
 * (Israeli Equal Rights for Persons with Disabilities Regulations, 2013, reg. 35).
 * Set these in the environment of each deployment. Empty values are left out of the page.
 */
export const accessibilityContact = () => ({
  name: process.env.A11Y_COORDINATOR_NAME?.trim() || "",
  phone: process.env.A11Y_COORDINATOR_PHONE?.trim() || "",
  email: process.env.A11Y_COORDINATOR_EMAIL?.trim() || "",
  address: process.env.A11Y_ORG_ADDRESS?.trim() || "",
});

/** Update whenever the statement or the site's accessibility changes. */
export const ACCESSIBILITY_STATEMENT_UPDATED = "2026-11-29";
