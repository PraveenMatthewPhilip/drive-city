import { formatDate, formatTimeRange, formatLessonClassType } from "@/lib/format"
import type { BookedClass } from "@/types/classes"

type PrintBookedClassesOptions = {
  studentName: string
  classes: BookedClass[]
  getInstructorName: (instructorId: string) => string
}

export function printBookedClasses({
  studentName,
  classes,
  getInstructorName,
}: PrintBookedClassesOptions) {
  const rows = classes
    .map(
      (bookedClass, index) => {
        return `
        <tr>
          <td>${index + 1}</td>
          <td>${formatDate(bookedClass.date)}</td>
          <td>${formatTimeRange(bookedClass.startTime, bookedClass.endTime)}</td>
          <td>${getInstructorName(bookedClass.instructorId)}</td>
          <td>${formatLessonClassType(bookedClass.classType)}</td>
        </tr>
      `
      }
    )
    .join("")

  const emptyRow = `
    <tr>
      <td colspan="5" style="text-align:center;color:#666;padding:24px;">
        Keine Unterrichtsstunden vorhanden.
      </td>
    </tr>
  `

  const printWindow = window.open("", "_blank")
  if (!printWindow) {
    return
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="de">
      <head>
        <meta charset="UTF-8" />
        <title>${studentName} – Unterrichtsstunden</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'DM Sans', Arial, sans-serif;
            color: #000;
            padding: 40px;
            line-height: 1.6;
          }
          @media print {
            @page {
              margin: 0;
            }
          }
          .header {
            margin-bottom: 32px;
            text-align: center;
          }
          .logo {
            font-family: 'Outfit', 'DM Sans', Arial, sans-serif;
            font-size: 64px;
            line-height: 1;
            font-weight: 900;
            color: #000000;
            text-align: center;
            margin-bottom: 12px;
          }
          .greeting {
            font-family: 'Outfit', sans-serif;
            font-size: 24px;
            font-weight: 600;
            letter-spacing: -0.025em;
            text-align: center;
            margin-bottom: 20px;
            line-height: 1.33;
          }
          .disclaimer {
            width: 90%;
            margin: 20px auto;
            padding: 16px 20px;
            font-size: 13px;
            text-align: left;
          }
          .table-title {
            font-family: 'Outfit', sans-serif;
            font-size: 18px;
            font-weight: bold;
            text-align: center;
            margin: 32px 0 16px;
            line-height: 1.75;
            color: oklch(0.148 0.004 228.8);
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
            margin-bottom: 32px;
          }
          th,
          td {
            border-bottom: 1px solid #e5e5e5;
            padding: 12px;
            text-align: left;
            vertical-align: middle;
            white-space: nowrap;
          }
          th {
            font-weight: bold;
          }
          tr:last-child td {
            border-bottom: none;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo" aria-label="Drive City">DC</div>
        </div>

        <h1 class="greeting">Hallo, ${studentName}</h1>

        <div class="disclaimer">
          Hier folgt eine Übersicht deiner geplanten Unterrichtsstunden. Fahrstunden/Termine müssen rechtzeitig vor Beginn, während unserer Öffnungszeiten, abgesagt werden, ansonsten müssen wir einen Stornobetrag berechnen. Die genauen Absagefristen und Stornogebühren sind unseren AGB's zu entnehmen.
        </div>

        <h2 class="table-title">Deine zukünftigen Unterrichtsstunden</h2>
        
        <table>
          <thead>
            <tr>
              <th>Nr.</th>
              <th>Datum</th>
              <th>Zeit</th>
              <th>Fahrlehrer</th>
              <th>Kursname</th>
            </tr>
          </thead>
          <tbody>
            ${classes.length > 0 ? rows : emptyRow}
          </tbody>
        </table>
      </body>
    </html>
  `)

  printWindow.document.close()
  printWindow.focus()
  setTimeout(() => {
    printWindow.print()
  }, 250)
}
