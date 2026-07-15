import { Router } from "express"
import { db } from "../data.js"

const router = Router()

router.post("/login", (req, res) => {
  const { loginId, password } = req.body as {
    loginId: string
    password: string
  }

  if (!loginId || !password) {
    res.status(400).json({ error: "loginId and password are required" })
    return
  }

  const normalizedLoginId = loginId.trim().toLowerCase()

  const instructor = db.instructors.find(
    (a) =>
      a.loginId.toLowerCase() === normalizedLoginId &&
      a.password === password &&
      a.status === "active"
  )

  if (instructor) {
    res.json({
      loginId: instructor.loginId,
      firstName: instructor.firstName,
      lastName: instructor.lastName,
      accountType: "instructor" as const,
      instructorId: instructor.id,
      photoUrl: instructor.photoUrl,
    })
    return
  }

  const admin = db.admins.find(
    (a) =>
      a.loginId.toLowerCase() === normalizedLoginId &&
      a.password === password &&
      a.status === "active"
  )

  if (admin) {
    res.json({
      loginId: admin.loginId,
      firstName: admin.firstName,
      lastName: admin.lastName,
      accountType: "admin" as const,
    })
    return
  }

  res.status(401).json({ error: "Invalid credentials" })
})

export default router
