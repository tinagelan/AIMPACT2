import Papa from "papaparse";
import { SEED_TOOLS } from "@/catalog/seedTools";
import type { Employee, Subscription } from "@/engine/types";
import { employeeSchema, ROLE_KEYS, subscriptionSchema } from "@/lib/profileSchema";

export type Row = Record<string, string>;

/** A value the import could not read and replaced with a default, so the user can check it. */
export interface ImportIssue {
  /** 1-based row number in the file, counting the header row. */
  row: number;
  field: "scope_pct" | "gross_salary" | "salary_min" | "salary_max" | "seats" | "monthly_cost_nis";
}

const uid = () => Math.random().toString(36).slice(2, 10);
const num = (v: string | undefined) => {
  if (v === undefined || v.trim() === "") return undefined;
  const n = Number(v.replace(/[,₪%\s]/g, ""));
  return Number.isFinite(n) ? n : undefined;
};
const norm = (s: string) => s.trim().toLowerCase().replace(/[\s-]+/g, "_");

/* ---------------- Column names: English template names plus common Hebrew/English variants ---------------- */

const HEADER_ALIASES: Record<string, string[]> = {
  role: ["role", "position", "job", "job_role", "תפקיד", "סוג_תפקיד"],
  title: ["title", "job_title", "שם_תפקיד", "תואר", "תואר_תפקיד", "תיאור_תפקיד"],
  scope_pct: ["scope_pct", "scope", "fte", "scope_percent", "היקף_משרה", "היקף", "אחוז_משרה", "אחוזי_משרה"],
  gross_salary: ["gross_salary", "salary", "gross", "monthly_salary", "שכר", "שכר_ברוטו", "משכורת", "ברוטו", "שכר_חודשי", "משכורת_ברוטו"],
  salary_min: ["salary_min", "min_salary", "שכר_מינימום", "שכר_מ", "שכר_מינימלי"],
  salary_max: ["salary_max", "max_salary", "שכר_מקסימום", "שכר_עד", "שכר_מקסימלי"],
  tenure_years: ["tenure_years", "tenure", "years", "ותק", "ותק_בשנים", "שנות_ותק"],
  section14: ["section14", "section_14", "סעיף_14", "סעיף14"],
  revenue_facing: ["revenue_facing", "מול_לקוחות", "מכניס_הכנסות", "מייצר_הכנסות"],
  tool: ["tool", "software", "tool_name", "כלי", "תוכנה", "שם_התוכנה", "שם_הכלי", "מערכת"],
  category: ["category", "קטגוריה", "סוג"],
  seats: ["seats", "licenses", "users", "רישיונות", "מושבים", "משתמשים", "מספר_משתמשים"],
  active_seats: ["active_seats", "active_users", "משתמשים_פעילים", "רישיונות_פעילים"],
  monthly_cost_nis: ["monthly_cost_nis", "monthly_cost", "cost", "price", "עלות", "עלות_חודשית", "מחיר", "מחיר_חודשי"],
  usage: ["usage", "שימוש", "רמת_שימוש"],
};
const HEADER_LOOKUP = new Map(Object.entries(HEADER_ALIASES).flatMap(([key, names]) => names.map((n) => [n, key] as const)));

/** Maps a column header to the template's field name; drops units such as "(₪)" or "%". */
export function canonicalHeader(raw: string): string {
  const h = norm(raw.replace(/^﻿/, "").replace(/\([^)]*\)/g, " ").replace(/[₪%"'׳״:.?]/g, " "))
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  return HEADER_LOOKUP.get(h) ?? h;
}

/* ---------------- Roles: keys, Hebrew and English names ---------------- */

/** Checked in order; the first keyword found in the role text wins. */
const ROLE_KEYWORDS: [string, (typeof ROLE_KEYS)[number]][] = [
  ["office_manager", "office_manager"], ["office manager", "office_manager"], ["מנהל משרד", "office_manager"], ["מנהלת משרד", "office_manager"],
  ["account_manager", "account_manager"], ["account manager", "account_manager"], ["מנהל לקוחות", "account_manager"], ["מנהלת לקוחות", "account_manager"], ["מנהלות לקוחות", "account_manager"], ["מנהלי לקוחות", "account_manager"],
  ["customer_service", "customer_service"], ["customer service", "customer_service"], ["support", "customer_service"], ["שירות", "customer_service"], ["תמיכה", "customer_service"],
  ["sales_rep", "sales_rep"], ["sales", "sales_rep"], ["מכירות", "sales_rep"], ["איש מכירות", "sales_rep"],
  ["bookkeep", "bookkeeper"], ["accountant", "bookkeeper"], ["הנהלת חשבונות", "bookkeeper"], ["מנהל חשבונות", "bookkeeper"], ["מנהלת חשבונות", "bookkeeper"], ["חשב", "bookkeeper"],
  ["operations", "operations_coordinator"], ["logistic", "operations_coordinator"], ["תפעול", "operations_coordinator"], ["לוגיסטיקה", "operations_coordinator"], ["מחסן", "operations_coordinator"],
  ["marketing", "marketing_specialist"], ["שיווק", "marketing_specialist"], ["משווק", "marketing_specialist"],
  ["design", "designer"], ["מעצב", "designer"], ["גרפיקאי", "designer"],
  ["consultant", "professional"], ["lawyer", "professional"], ["professional", "professional"], ["יועץ", "professional"], ["עו״ד", "professional"], ["עורך דין", "professional"], ["עורכת דין", "professional"], ["רו״ח", "professional"], ["רואה חשבון", "professional"], ["רואת חשבון", "professional"],
  ["agent", "agent"], ["broker", "agent"], ["סוכן", "agent"], ["מתווך", "agent"],
  ["admin", "admin_coordinator"], ["coordinator", "admin_coordinator"], ["secretary", "admin_coordinator"], ["אדמיניסטר", "admin_coordinator"], ["רכז", "admin_coordinator"], ["מזכיר", "admin_coordinator"],
  ["manager", "manager"], ["מנהל", "manager"],
];

export function roleFromText(raw: string): (typeof ROLE_KEYS)[number] {
  const key = norm(raw);
  if ((ROLE_KEYS as readonly string[]).includes(key)) return key as (typeof ROLE_KEYS)[number];
  // Unify quote marks (עו"ד → עו״ד) and drop gender slashes (מעצב/ת → מעצב).
  const text = raw.toLowerCase().replace(/["']{1,2}/g, "״").replace(/\/\S*/g, " ").replace(/\s+/g, " ").trim();
  for (const [kw, role] of ROLE_KEYWORDS) if (text.includes(kw)) return role;
  return "other";
}

/* ---------------- File readers ---------------- */

export function parseCsv(text: string): Row[] {
  const res = Papa.parse<Row>(text.replace(/^﻿/, ""), { header: true, skipEmptyLines: true, transformHeader: canonicalHeader });
  return res.data;
}

/** Text of an Excel cell: formulas give their result, rich text and links give their text. */
export function cellText(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v !== "object") return String(v);
  const o = v as Record<string, unknown>;
  if ("result" in o) return cellText(o.result);
  if (Array.isArray(o.richText)) return (o.richText as { text?: unknown }[]).map((p) => String(p.text ?? "")).join("");
  if ("text" in o) return cellText(o.text);
  if ("error" in o) return "";
  return "";
}

export async function parseXlsx(buf: ArrayBuffer): Promise<Row[]> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.worksheets[0];
  if (!ws) return [];
  const headers: string[] = [];
  const rows: Row[] = [];
  ws.eachRow({ includeEmpty: false }, (row, i) => {
    const values = (row.values as unknown[]).slice(1);
    const texts = Array.from({ length: Math.max(values.length, headers.length) }, (_, j) => cellText(values[j]).trim());
    if (headers.length === 0) headers.push(...texts.map(canonicalHeader));
    else if (texts.some((t) => t !== "")) rows.push({ ...Object.fromEntries(headers.map((h, j) => [h, texts[j] ?? ""])), __row: String(i) });
  });
  return rows;
}

/* ---------------- Rows → records ---------------- */

/** Accepts 50, "50%", or Excel's 0.5 for a percentage cell. */
function scopePct(v: string | undefined): number | undefined {
  const n = num(v);
  if (n === undefined) return undefined;
  const pct = n > 0 && n <= 1 && !v!.includes("%") ? n * 100 : n;
  return pct >= 0 && pct <= 100 ? Math.round(pct * 10) / 10 : undefined;
}

const unreadable = (v: string | undefined, parsed: number | undefined) => v !== undefined && v.trim() !== "" && parsed === undefined;

/** Converts template rows into typed, validated records. Invalid rows are skipped; guessed values are reported. */
export function rowsToRecords(rows: Row[]): { employees: Employee[]; subscriptions: Subscription[]; skipped: number; issues: ImportIssue[] } {
  const employees: Employee[] = [];
  const subscriptions: Subscription[] = [];
  const issues: ImportIssue[] = [];
  let skipped = 0;
  rows.forEach((r, idx) => {
    const rowNo = Number(r.__row) || idx + 2;
    const flag = (field: ImportIssue["field"]) => issues.push({ row: rowNo, field });
    if (r.role !== undefined && r.role.trim() !== "") {
      const role = roleFromText(r.role);
      const exact = num(r.gross_salary);
      const min = num(r.salary_min);
      const max = num(r.salary_max);
      const scope = scopePct(r.scope_pct);
      if (unreadable(r.scope_pct, scope)) flag("scope_pct");
      if (unreadable(r.gross_salary, exact)) flag("gross_salary");
      if (unreadable(r.salary_min, min)) flag("salary_min");
      if (unreadable(r.salary_max, max)) flag("salary_max");
      const lo = min ?? max;
      const hi = max ?? min;
      const s14 = norm(r.section14 ?? "");
      const candidate = {
        id: uid(),
        role,
        // Keep the original wording when the role was not recognised, so nothing is lost.
        title: r.title?.trim() || (!(ROLE_KEYS as readonly string[]).includes(norm(r.role)) ? r.role.trim() : undefined),
        scopePct: scope ?? 100,
        salary: exact !== undefined ? { exact } : lo !== undefined && hi !== undefined ? { range: { min: Math.min(lo, hi), max: Math.max(lo, hi) } } : {},
        tenureYears: num(r.tenure_years),
        section14: s14 === "yes" || s14 === "כן" ? "yes" : s14 === "no" || s14 === "לא" ? "no" : "unknown",
        revenueFacing: ["yes", "true", "1", "כן"].includes(norm(r.revenue_facing ?? "")),
      };
      if (candidate.title && candidate.title.length > 80) candidate.title = candidate.title.slice(0, 80);
      const ok = employeeSchema.safeParse(candidate);
      if (ok.success) employees.push(ok.data as Employee);
      else skipped++;
    } else if (r.tool !== undefined && r.tool.trim() !== "") {
      const name = r.tool.trim();
      const tool = SEED_TOOLS.find((t) => t.id === norm(name) || t.name.toLowerCase() === name.toLowerCase());
      const usage = norm(r.usage ?? "");
      const seats = num(r.seats);
      const cost = num(r.monthly_cost_nis);
      if (unreadable(r.seats, seats)) flag("seats");
      if (unreadable(r.monthly_cost_nis, cost)) flag("monthly_cost_nis");
      const candidate = {
        id: uid(),
        toolId: tool?.id,
        name: (tool?.name ?? name).slice(0, 80),
        category: tool ? undefined : r.category?.trim() || undefined,
        seats: Math.round(seats ?? 1),
        activeSeats: num(r.active_seats) !== undefined ? Math.round(num(r.active_seats)!) : undefined,
        monthlyCostNis: cost ?? 0,
        usage: ["high", "medium", "low"].includes(usage) ? usage : usage === "גבוה" ? "high" : usage === "בינוני" ? "medium" : usage === "נמוך" ? "low" : "unknown",
      };
      const ok = subscriptionSchema.safeParse(candidate);
      if (ok.success) subscriptions.push(ok.data as Subscription);
      else skipped++;
    } else if (Object.entries(r).some(([k, v]) => k !== "__row" && String(v ?? "").trim() !== "")) skipped++;
  });
  return { employees, subscriptions, skipped, issues };
}
