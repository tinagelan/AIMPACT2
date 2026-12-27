import type { Employee, Subscription } from "@/engine/types";

/* ---------------- Merging an import into the profile ---------------- */

export const MAX_EMPLOYEES = 500;
export const MAX_SUBSCRIPTIONS = 200;

const employeeKey = (e: Employee) =>
  JSON.stringify([e.role, e.title ?? "", e.scopePct, e.salary.exact ?? null, e.salary.range?.min ?? null, e.salary.range?.max ?? null, e.tenureYears ?? null, e.section14]);

/**
 * Adds imported records to the current lists. Rows that already exist (the same file
 * uploaded again) are skipped, matched one to one so two identical people in one file
 * both count the first time. Stops at the profile limits and reports what was left out.
 */
export function mergeImport(
  current: { employees: Employee[]; subscriptions: Subscription[] },
  incoming: { employees: Employee[]; subscriptions: Subscription[] },
) {
  const pool = new Map<string, number>();
  for (const e of current.employees) pool.set(employeeKey(e), (pool.get(employeeKey(e)) ?? 0) + 1);
  const employees = [...current.employees];
  let duplicates = 0;
  let overLimit = 0;
  for (const e of incoming.employees) {
    const k = employeeKey(e);
    const left = pool.get(k) ?? 0;
    if (left > 0) {
      pool.set(k, left - 1);
      duplicates++;
    } else if (employees.length >= MAX_EMPLOYEES) overLimit++;
    else employees.push(e);
  }
  const names = new Set(current.subscriptions.map((s) => s.name.trim().toLowerCase()));
  const subscriptions = [...current.subscriptions];
  for (const s of incoming.subscriptions) {
    const k = s.name.trim().toLowerCase();
    if (names.has(k)) duplicates++;
    else if (subscriptions.length >= MAX_SUBSCRIPTIONS) overLimit++;
    else {
      names.add(k);
      subscriptions.push(s);
    }
  }
  const added = employees.length - current.employees.length + subscriptions.length - current.subscriptions.length;
  return { employees, subscriptions, added, duplicates, overLimit, addedEmployees: employees.length - current.employees.length };
}
