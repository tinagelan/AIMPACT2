import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Card } from "@/components/ui";
import { ACCESSIBILITY_CONTACT, STATEMENT_UPDATED } from "@/lib/accessibility";

const TEXT = {
  he: {
    title: "הצהרת נגישות",
    intro:
      "אנחנו רואים חשיבות רבה במתן שירות שוויוני לכל המשתמשים, ובכלל זה לאנשים עם מוגבלות. השקענו מאמצים כדי שהאתר יהיה נוח, נגיש וזמין לשימוש.",
    levelTitle: "רמת הנגישות",
    level:
      "האתר הונגש בהתאם לתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע״ג–2013, ולתקן הישראלי ת״י 5568, ברמה AA. התקן מבוסס על הנחיות WCAG 2.0 של ארגון W3C.",
    doneTitle: "מה הונגש באתר",
    done: [
      "ניווט מלא באמצעות המקלדת, עם סימון פוקוס בולט וקישור \"דילוג לתוכן הראשי\".",
      "תמיכה בקוראי מסך: תוויות לכל שדות הטפסים, כותרות מסודרות, ציון העמוד הנוכחי בתפריט, והקראה של הודעות שגיאה, שמירה ומחיקה.",
      "ניגודיות צבעים לפי התקן, וגבולות שדות ברורים.",
      "מידע שמוצג בתרשים (מטריצת השפעה/מאמץ) מוצג גם בטבלה טקסטואלית.",
      "התאמה לכיווניות עברית (RTL) ואנגלית, וסימון שפה בכל עמוד.",
      "האתר מתאים לתצוגה בטלפון ובהגדלת טקסט עד 200%, ומכבד הגדרות מערכת להפחתת תנועה.",
      "כל עמוד מקבל כותרת שמתארת את תוכנו, וקישורים שנפתחים בלשונית חדשה מסומנים.",
    ],
    menuTitle: "תפריט הנגישות",
    menu: "בכל עמוד יש כפתור עגול כחול עם סמל של אדם, בפינה התחתונה. לחיצה עליו (או מעבר אליו במקש Tab ולחיצה על Enter) פותחת תפריט שבו אפשר:",
    menuItems: [
      "להגדיל או להקטין את הטקסט (עד 150%)",
      "להפעיל ניגודיות גבוהה",
      "להציג את האתר בשחור-לבן",
      "להדגיש את כל הקישורים",
      "לעבור לגופן קריא עם ריווח רחב",
      "לעצור אנימציות",
      "לאפס את כל ההגדרות",
    ],
    menuNote: "ההגדרות נשמרות בדפדפן ונשארות פעילות במעבר בין עמודים. מקש Escape סוגר את התפריט.",
    limitsTitle: "רכיבים שאינם נגישים במלואם",
    limits: [
      "קישורים לאתרי ספקי תוכנה (דפי מחירים) מובילים לאתרים חיצוניים שאינם בשליטתנו.",
      "ייצוא הדוח ל־PDF נעשה באמצעות חלון ההדפסה של הדפדפן, ונגישות הקובץ שנוצר תלויה בדפדפן.",
    ],
    browsersTitle: "דפדפנים וטכנולוגיות מסייעות",
    browsers: "האתר מותאם לגרסאות העדכניות של הדפדפנים Chrome, Edge, Firefox ו־Safari, ולעבודה עם קוראי מסך.",
    contactTitle: "פניות בנושא נגישות",
    contact:
      "נתקלתם בבעיית נגישות? נשמח שתספרו לנו, ונטפל בפנייה בהקדם. כדי שנוכל לעזור, ציינו בפנייה את תיאור הבעיה, את העמוד שבו היא הופיעה ואת סוג הדפדפן והטכנולוגיה המסייעת שבהם השתמשתם.",
    coordinator: "רכז/ת הנגישות",
    phone: "טלפון",
    email: "דוא״ל",
    address: "כתובת",
    updated: "ההצהרה עודכנה בתאריך",
  },
  en: {
    title: "Accessibility statement",
    intro:
      "We want every user, including people with disabilities, to get equal service. We have worked to make this site comfortable, accessible and usable for everyone.",
    levelTitle: "Accessibility level",
    level:
      "The site was made accessible according to Israel's Equal Rights for Persons with Disabilities (Service Accessibility Adjustments) Regulations, 2013, and Israeli Standard IS 5568 at level AA, which is based on the W3C's WCAG 2.0 guidelines.",
    doneTitle: "What we made accessible",
    done: [
      "Full keyboard navigation, with a clear focus indicator and a \"Skip to main content\" link.",
      "Screen reader support: labels on all form fields, structured headings, the current page marked in the menu, and announced error, save and delete messages.",
      "Colour contrast that meets the standard, and clearly visible field borders.",
      "Information shown in a chart (the impact/effort matrix) is also given as a text table.",
      "Right-to-left Hebrew and left-to-right English layouts, with the language marked on every page.",
      "Works on phones and with text enlarged up to 200%, and respects the system's reduce-motion setting.",
      "Every page has a descriptive title, and links that open a new tab are announced.",
    ],
    menuTitle: "The accessibility menu",
    menu: "Every page has a round blue button with a person icon in the bottom corner. Click it (or Tab to it and press Enter) to open a menu where you can:",
    menuItems: [
      "Make text larger or smaller (up to 150%)",
      "Turn on high contrast",
      "Show the site in black and white",
      "Highlight every link",
      "Switch to a readable font with wider spacing",
      "Stop animations",
      "Reset all settings",
    ],
    menuNote: "Your settings are saved in your browser and stay on as you move between pages. Escape closes the menu.",
    limitsTitle: "Parts that are not fully accessible",
    limits: [
      "Links to software vendors' pricing pages lead to external sites that we do not control.",
      "PDF export uses the browser's print dialog, so the accessibility of the saved file depends on the browser.",
    ],
    browsersTitle: "Browsers and assistive technology",
    browsers: "The site is built for current versions of Chrome, Edge, Firefox and Safari, and for use with screen readers.",
    contactTitle: "Accessibility contact",
    contact:
      "If you run into an accessibility problem, please tell us and we will deal with it promptly. To help us, describe the problem, the page where it happened, and the browser and assistive technology you used.",
    coordinator: "Accessibility coordinator",
    phone: "Phone",
    email: "Email",
    address: "Address",
    updated: "Last updated",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: TEXT[locale === "en" ? "en" : "he"].title };
}

export default async function AccessibilityStatement({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale === "en" ? "en" : "he";
  const t = TEXT[l];
  const c = ACCESSIBILITY_CONTACT;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6 leading-relaxed">
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p>{t.intro}</p>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t.levelTitle}</h2>
        <p>{t.level}</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t.doneTitle}</h2>
        <ul className="flex list-disc flex-col gap-1 ps-5">
          {t.done.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t.menuTitle}</h2>
        <p>{t.menu}</p>
        <ul className="flex list-disc flex-col gap-1 ps-5">
          {t.menuItems.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="text-muted">{t.menuNote}</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t.limitsTitle}</h2>
        <ul className="flex list-disc flex-col gap-1 ps-5">
          {t.limits.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t.browsersTitle}</h2>
        <p>{t.browsers}</p>
      </section>

      <Card>
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{t.contactTitle}</h2>
          <p>{t.contact}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="font-medium">{t.coordinator}</dt>
            <dd>{c.name[l]}</dd>
            <dt className="font-medium">{t.phone}</dt>
            <dd className="num">{c.phone}</dd>
            <dt className="font-medium">{t.email}</dt>
            <dd dir="ltr" className="text-start">
              {c.email}
            </dd>
            <dt className="font-medium">{t.address}</dt>
            <dd>{c.address[l]}</dd>
          </dl>
        </section>
      </Card>

      <p className="text-sm text-muted">
        {t.updated}: <time dateTime={STATEMENT_UPDATED} className="num">{STATEMENT_UPDATED.split("-").reverse().join("/")}</time>
      </p>
    </article>
  );
}
