import { Router } from "express"
import { db, generateId } from "../data.js"
import type { Student } from "../data.js"

const router = Router()

router.get("/", (_req, res) => {
  res.json(db.students)
})

router.get("/:id", (req, res) => {
  const student = db.students.find((s) => s.id === req.params.id)
  if (!student) {
    res.status(404).json({ error: "Student not found" })
    return
  }
  res.json(student)
})

router.post("/", (req, res) => {
  const body = req.body as Omit<Student, "id">
  const student: Student = { ...body, id: generateId() }
  db.students.push(student)
  res.status(201).json(student)
})

router.put("/:id", (req, res) => {
  const idx = db.students.findIndex((s) => s.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ error: "Student not found" })
    return
  }
  const updated = { ...req.body, id: req.params.id } as Student
  db.students[idx] = updated
  res.json(updated)
})

export default router
