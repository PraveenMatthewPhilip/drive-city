import { Router } from "express"
import { db, generateId } from "../data.js"
import type { BookedClass } from "../data.js"

const router = Router()

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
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
      return "Instructor already has a class"
    }
    if (existing.studentId === booking.studentId) {
      return "Student already has a class"
    }
    if (
      booking.vehicleId &&
      existing.vehicleId &&
      existing.vehicleId === booking.vehicleId
    ) {
      return "The car is already booked for another class"
    }
  }

  return null
}

router.get("/", (_req, res) => {
  res.json(db.bookedClasses)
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
