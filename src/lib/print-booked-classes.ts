import { formatClassStatus, formatDate, formatTimeRange } from "@/lib/format"
import type { BookedClass } from "@/types/classes"

type PrintBookedClassesOptions = {
  studentName: string
  filterLabel: string
  classes: BookedClass[]
  getInstructorName: (instructorId: string) => string
}

export function printBookedClasses({
  studentName,
  filterLabel,
  classes,
  getInstructorName,
}: PrintBookedClassesOptions) {
  const rows = classes
    .map(
      (bookedClass) => `
        <tr>
          <td>${formatDate(bookedClass.date)}</td>
          <td>${formatTimeRange(bookedClass.startTime, bookedClass.endTime)}</td>
          <td>${getInstructorName(bookedClass.instructorId)}</td>
          <td>${formatClassStatus(bookedClass.status)}</td>
        </tr>
      `
    )
    .join("")

  const emptyRow = `
    <tr>
      <td colspan="4" style="text-align:center;color:#666;padding:24px;">
        No classes to display.
      </td>
    </tr>
  `

  const printWindow = window.open("", "_blank", "noopener,noreferrer")
  if (!printWindow) {
    return
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>${studentName} – Booked Classes</title>
        <style>
          body {
            font-family: system-ui, sans-serif;
            color: #111;
            margin: 32px;
          }
          h1 {
            font-size: 20px;
            margin: 0 0 4px;
          }
          p {
            margin: 0 0 24px;
            color: #666;
            font-size: 14px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 10px 12px;
            text-align: left;
          }
          th {
            background: #f5f5f5;
            font-weight: 600;
          }
        </style>
      </head>
      <body>
        <h1>${studentName}</h1>
        <p>Booked classes – ${filterLabel}</p>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Instructor</th>
              <th>Status</th>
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
  printWindow.print()
  printWindow.close()
}
