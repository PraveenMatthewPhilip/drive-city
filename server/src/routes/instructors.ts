import { Router } from "express"
import { db, generateId } from "../data.js"
import type { Instructor } from "../data.js"

const router = Router()

router.get("/", (_req, res) => {
  res.json(db.instructors)
})

router.get("/:id", (req, res) => {
  const instructor = db.instructors.find((i) => i.id === req.params.id)
  if (!instructor) {
    res.status(404).json({ error: "Instructor not found" })
    return
  }
  res.json(instructor)
})

router.post("/", (req, res) => {
  const body = req.body as Omit<Instructor, "id">
  const instructor: Instructor = { ...body, id: generateId() }
  db.instructors.push(instructor)
  res.status(201).json(instructor)
})

router.put("/:id", (req, res) => {
  const idx = db.instructors.findIndex((i) => i.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ error: "Instructor not found" })
    return
  }
  const updated = { ...req.body, id: req.params.id } as Instructor
  db.instructors[idx] = updated
  res.json(updated)
})

export default router
