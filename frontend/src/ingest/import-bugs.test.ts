import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import type { Employee } from "@/engine/types";
import { repairProfile, sectionOf } from "@/lib/profileSchema";
import { MAX_EMPLOYEES, mergeImport } from "./merge";
import { canonicalHeader, parseCsv, parseXlsx, roleFromText, rowsToRecords } from "./parse";

async function xlsx(build: (ws: ExcelJS.Worksheet) => void): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  build(wb.addWorksheet("Team"));
  const buf = await wb.xlsx.writeBuffer();
  return buf as ArrayBuffer;
}

describe("Excel import", () => {
  it("reads formula results, bold (rich text) headers and percentage cells", async () => {
    const buf = await xlsx((ws) => {
      ws.getCell("A1").value = { richText: [{ text: "role", font: { bold: true } }] };
      ws.getCell("B1").value = "gross_salary";
      ws.getCell("C1").value = "scope_pct";
      ws.getCell("A2").value = "designer";
      ws.getCell("B2").value = { formula: "9000+1000", result: 10000 };
      ws.getCell("C2").value = 0.5;
      ws.getCell("C2").numFmt = "0%";
    });
    const rows = await parseXlsx(buf);
    expect(Object.keys(rows[0])).toContain("role");
    expect(Object.keys(rows[0]).join()).not.toContain("[object Object]");
    const r = rowsToRecords(rows);
    expect(r.employees).toHaveLength(1);
    expect(r.employees[0].salary.exact).toBe(10000);
    expect(r.employees[0].scopePct).toBe(50);
  });

  it("reads Hebrew column names and Hebrew roles", async () => {
    const buf = await xlsx((ws) => {
      ws.addRow(["תפקיד", "שכר ברוטו (₪)", "היקף משרה", "סעיף 14"]);
      ws.addRow(["מעצבת", 12000, "50%", "כן"]);
      ws.addRow(["מנהלת לקוחות", 14000, 80, "לא"]);
      ws.addRow(["נהג משלוחים", 9000, 100, ""]);
    });
    const r = rowsToRecords(await parseXlsx(buf));
    expect(r.employees.map((e) => e.role)).toEqual(["designer", "account_manager", "other"]);
    expect(r.employees[0]).toMatchObject({ scopePct: 50, section14: "yes", salary: { exact: 12000 } });
    // An unrecognised role keeps its wording as the title instead of being lost.
    expect(r.employees[2].title).toBe("נהג משלוחים");
  });
});

describe("CSV import", () => {
  it('keeps "50%" as 50% and reports values it could not read', () => {
    const r = rowsToRecords(parseCsv("role,scope_pct,gross_salary\nsales_rep,50%,9000\nsales_rep,half,abc\n"));
    expect(r.employees[0].scopePct).toBe(50);
    expect(r.employees[1].scopePct).toBe(100);
    expect(r.issues).toEqual([
      { row: 3, field: "scope_pct" },
      { row: 3, field: "gross_salary" },
    ]);
  });

  it("maps headers and roles in either language", () => {
    expect(canonicalHeader("Gross Salary")).toBe("gross_salary");
    expect(canonicalHeader("היקף משרה %")).toBe("scope_pct");
    expect(roleFromText("עו\"ד")).toBe("professional");
    expect(roleFromText("Office Manager")).toBe("office_manager");
    expect(roleFromText("רכז/ת אדמיניסטרציה")).toBe("admin_coordinator");
  });
});

const emp = (i: number, extra: Partial<Employee> = {}): Employee => ({
  id: `e${i}`,
  role: "designer",
  scopePct: 100,
  salary: { exact: 10000 + i },
  section14: "unknown",
  ...extra,
});

describe("merging an import", () => {
  it("does not duplicate rows when the same file is uploaded twice", () => {
    const file = { employees: [emp(1), emp(1, { id: "x" }), emp(2)], subscriptions: [] };
    const once = mergeImport({ employees: [], subscriptions: [] }, file);
    expect(once.employees).toHaveLength(3); // two identical people in one file both count
    const twice = mergeImport(once, { employees: file.employees.map((e, i) => ({ ...e, id: `n${i}` })), subscriptions: [] });
    expect(twice.employees).toHaveLength(3);
    expect(twice.duplicates).toBe(3);
  });

  it(`stops at ${MAX_EMPLOYEES} employees and reports the rest`, () => {
    const many = Array.from({ length: 600 }, (_, i) => emp(i));
    const m = mergeImport({ employees: [], subscriptions: [] }, { employees: many, subscriptions: [] });
    expect(m.employees).toHaveLength(MAX_EMPLOYEES);
    expect(m.overLimit).toBe(100);
  });
});

describe("saving the wizard", () => {
  it("swaps a salary range typed the wrong way round", () => {
    const fixed = repairProfile({ employees: [emp(1, { salary: { range: { min: 15000, max: 9000 } } })] }) as { employees: Employee[] };
    expect(fixed.employees[0].salary.range).toEqual({ min: 9000, max: 15000 });
  });

  it("names the step that holds an invalid value", () => {
    expect(sectionOf("employees")).toBe("team");
    expect(sectionOf("subscriptions")).toBe("tech");
    expect(sectionOf("settings")).toBeUndefined();
  });
});
