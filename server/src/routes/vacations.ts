import { Router } from "express"
import { db, generateId } from "../data.js"
import type { InstructorVacation } from "../data.js"

const router = Router()

router.get("/", (_req, res) => {
  res.json(db.instructorVacations)
})

router.post("/", (req, res) => {
  const body = req.body as Omit<InstructorVacation, "id">
  const vacation: InstructorVacation = { ...body, id: generateId() }
  db.instructorVacations.push(vacation)
  res.status(201).json(vacation)
})

router.put("/:id", (req, res) => {
  const idx = db.instructorVacations.findIndex((v) => v.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ error: "Vacation not found" })
    return
  }
  const updated = { ...req.body, id: req.params.id } as InstructorVacation
  db.instructorVacations[idx] = updated
  res.json(updated)
})

router.delete("/:id", (req, res) => {
  const idx = db.instructorVacations.findIndex((v) => v.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ error: "Vacation not found" })
    return
  }
  db.instructorVacations.splice(idx, 1)
  res.status(204).end()
})

export default router
