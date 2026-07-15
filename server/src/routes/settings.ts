import { Router } from "express"
import { db } from "../data.js"
import type { LicenseTypeOption, ExamLocation, Vehicle } from "../data.js"

const router = Router()

// ── License Types ──

router.get("/license-types", (_req, res) => {
  res.json(db.licenseTypes)
})

router.put("/license-types", (req, res) => {
  const types = req.body as LicenseTypeOption[]
  db.licenseTypes.length = 0
  db.licenseTypes.push(...types)
  res.json(db.licenseTypes)
})

// ── Exam Locations ──

router.get("/exam-locations", (_req, res) => {
  res.json(db.examLocations)
})

router.put("/exam-locations", (req, res) => {
  const locations = req.body as ExamLocation[]
  db.examLocations.length = 0
  db.examLocations.push(...locations)
  res.json(db.examLocations)
})

// ── Vehicles ──

router.get("/vehicles", (_req, res) => {
  res.json(db.vehicles)
})

router.put("/vehicles", (req, res) => {
  const vehicleList = req.body as Vehicle[]
  db.vehicles.length = 0
  db.vehicles.push(...vehicleList)
  res.json(db.vehicles)
})

export default router
