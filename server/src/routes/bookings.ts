import { Router } from "express"
import { db, generateId } from "../data.js"
import type { BookedClass } from "../data.js"

const router = Router()

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`
}

function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

function isVacationOnDate(
  vacation: (typeof db.instructorVacations)[number],
  date: string
): boolean {
  return vacation.startDate <= date && date <= vacation.endDate
}

function findConflict(
  booking: Omit<BookedClass, "id">,
  excludeId?: string
): string | null {
  const start = timeToMinutes(booking.startTime)
  const end = timeToMinutes(booking.endTime)

  for (const existing of db.bookedClasses) {
    if (existing.status === "cancelled") continue
    if (excludeId && existing.id === excludeId) continue
    if (existing.date !== booking.date) continue

    const existingStart = timeToMinutes(existing.startTime)
    const existingEnd = timeToMinutes(existing.endTime)
    if (start >= existingEnd || end <= existingStart) continue

    if (existing.instructorId === booking.instructorId) {
      return "booking.instructorConflict"
    }
    if (existing.studentId === booking.studentId) {
      return "booking.studentConflict"
    }
    if (
      booking.vehicleId &&
      existing.vehicleId &&
      existing.vehicleId === booking.vehicleId
    ) {
      return "booking.vehicleConflict"
    }
  }

  for (const vacation of db.instructorVacations) {
    if (vacation.instructorId !== booking.instructorId) continue
    if (!isVacationOnDate(vacation, booking.date)) continue

    const vacationStart = timeToMinutes(vacation.startTime)
    const vacationEnd = timeToMinutes(vacation.endTime)
    if (start >= vacationEnd || end <= vacationStart) continue

    return "booking.instructorVacationConflict"
  }

  return null
}

router.get("/availability/:instructorId", (req, res) => {
  const instructor = db.instructors.find(
    (item) => item.id === req.params.instructorId
  )
  const duration = Number(req.query.duration)

  if (!instructor) {
    res.status(404).json({ error: "Instructor not found" })
    return
  }

  if (!Number.isInteger(duration) || duration <= 0 || duration > 600) {
    res.status(400).json({ error: "Duration must be between 1 and 600 minutes" })
    return
  }

  const businessStart = 8 * 60
  const businessEnd = 18 * 60
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes()

  for (let offset = 0; offset < 90; offset += 1) {
    const day = addDays(today, offset)
    if (day.getDay() === 0 || day.getDay() === 6) continue

    const date = toDateKey(day)
    const occupiedIntervals = [
      ...db.bookedClasses
        .filter(
          (booking) =>
            booking.instructorId === instructor.id &&
            booking.date === date &&
            booking.status !== "cancelled"
        )
        .map((booking) => ({
          start: timeToMinutes(booking.startTime),
          end: timeToMinutes(booking.endTime),
        })),
      ...db.instructorVacations
        .filter(
          (vacation) =>
            vacation.instructorId === instructor.id &&
            isVacationOnDate(vacation, date)
        )
        .map((vacation) => ({
          start: timeToMinutes(vacation.startTime),
          end: timeToMinutes(vacation.endTime),
        })),
    ].sort((a, b) => a.start - b.start)

    let start = offset === 0 ? Math.max(businessStart, nowMinutes) : businessStart
    for (const interval of occupiedIntervals) {
      if (interval.end <= start) continue
      if (start + duration <= interval.start) break
      start = Math.max(start, interval.end)
    }

    if (start + duration <= businessEnd) {
      res.json({
        available: true,
        date,
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + duration),
      })
      return
    }
  }

  res.json({ available: false })
})

router.get("/", (_req, res) => {
  res.json(db.bookedClasses)
})

router.post("/validate", (req, res) => {
  const { booking, excludeId } = req.body as {
    booking: Omit<BookedClass, "id">
    excludeId?: string
  }

  if (!booking?.instructorId || !booking.date || !booking.startTime || !booking.endTime) {
    res.status(400).json({ error: "Instructor, date, start time, and end time are required" })
    return
  }

  const conflict = findConflict(booking, excludeId)
  res.json(conflict ? { conflict: true, message: conflict } : { conflict: false })
})

router.post("/", (req, res) => {
  const body = req.body as Omit<BookedClass, "id">
  const conflict = findConflict(body)
  if (conflict) {
    res.status(409).json({ error: conflict })
    return
  }
  const booking: BookedClass = { ...body, id: generateId() }
  db.bookedClasses.push(booking)
  res.status(201).json(booking)
})

router.put("/:id", (req, res) => {
  const idx = db.bookedClasses.findIndex((b) => b.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ error: "Booking not found" })
    return
  }
  const updated = { ...req.body, id: req.params.id } as BookedClass
  if (updated.status !== "cancelled") {
    const conflict = findConflict(updated, req.params.id)
    if (conflict) {
      res.status(409).json({ error: conflict })
      return
    }
  }
  db.bookedClasses[idx] = updated
  res.json(updated)
})

router.delete("/:id", (req, res) => {
  const idx = db.bookedClasses.findIndex((b) => b.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ error: "Booking not found" })
    return
  }
  db.bookedClasses.splice(idx, 1)
  res.status(204).end()
})

export default router
