import { formatDate, formatTimeRange, formatLessonClassType } from "@/lib/format"
import type { BookedClass } from "@/types/classes"

type PrintBookedClassesOptions = {
  studentName: string
  classes: BookedClass[]
  getInstructorName: (instructorId: string) => string
  examLocations?: { id: string; name: string; address: string }[]
}

export function printBookedClasses({
  studentName,
  classes,
  getInstructorName,
  examLocations = [],
}: PrintBookedClassesOptions) {
  const rows = classes
    .map(
      (bookedClass) => {
        const location = bookedClass.classType === "pruefung" && bookedClass.examLocationId
          ? (() => {
              const loc = examLocations.find((loc) => loc.id === bookedClass.examLocationId)
              return loc ? `${loc.name}, ${loc.address}` : "Fahrschule DriveCity"
            })()
          : "Fahrschule DriveCity"
        return `
        <tr>
          <td>${formatDate(bookedClass.date)}</td>
          <td>${formatTimeRange(bookedClass.startTime, bookedClass.endTime)}</td>
          <td>${getInstructorName(bookedClass.instructorId)}</td>
          <td>${formatLessonClassType(bookedClass.classType)}</td>
          <td>${location}</td>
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

  const logoUrl = `${window.location.origin}/drive-city-logo-light.png`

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
          .logo img {
            height: 100px;
            margin: 0 auto;
          }
          .phone {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            font-size: 18px;
            font-weight: bold;
            color: #374151;
            margin-top: -8px;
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
          <div class="logo">
            <img src="${logoUrl}" alt="DriveCity Logo" />
          </div>
          <div class="phone">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            <span>+49 30 28675077</span>
          </div>
        </div>

        <h1 class="greeting">Hallo, ${studentName}</h1>

        <div class="disclaimer">
          Hier folgt eine Übersicht deiner geplanten Unterrichtsstunden. Fahrstunden/Termine müssen rechtzeitig vor Beginn, während unserer Öffnungszeiten, abgesagt werden, ansonsten müssen wir einen Stornobetrag berechnen. Die genauen Absagefristen und Stornogebühren sind unseren AGB's zu entnehmen.
        </div>

        <h2 class="table-title">Deine zukünftigen Unterrichtsstunden</h2>
        
        <table>
          <thead>
            <tr>
              <th>Datum</th>
              <th>Zeit</th>
              <th>Fahrlehrer</th>
              <th>Kursname</th>
              <th>Niederlassung</th>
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
