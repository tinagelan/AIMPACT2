# Backend

שרת Node.js נפרד, בלי תלויות חיצוניות. מחובר לסרוויס `backend` ב-Railway (Root Directory: `/backend`).

כרגע הוא מחזיר רק בדיקת תקינות: `GET /health`. כאן תיכנס לוגיקת שרת עתידית.

```powershell
npm start
npm test
```

הפורט נקבע מ-`PORT` (ברירת מחדל 4000).
