import { Router } from "express"
import { db, generateId } from "../data.js"
import type { Admin } from "../data.js"

const router = Router()

router.get("/", (_req, res) => {
  res.json(db.admins)
})

router.post("/", (req, res) => {
  const body = req.body as Omit<Admin, "id">
  const admin: Admin = { ...body, id: generateId() }
  db.admins.push(admin)
  res.status(201).json(admin)
})

router.put("/:id", (req, res) => {
  const idx = db.admins.findIndex((a) => a.id === req.params.id)
  if (idx === -1) {
    res.status(404).json({ error: "Admin not found" })
    return
  }
  const updated = { ...req.body, id: req.params.id } as Admin
  db.admins[idx] = updated
  res.json(updated)
})

export default router
