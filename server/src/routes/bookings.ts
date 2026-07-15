import { Router } from "express"
import { db, generateId } from "../data.js"
import type { BookedClass } from "../data.js"

const router = Router()

router.get("/", (_req, res) => {
  res.json(db.bookedClasses)
})

router.post("/", (req, res) => {
  const body = req.body as Omit<BookedClass, "id">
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
