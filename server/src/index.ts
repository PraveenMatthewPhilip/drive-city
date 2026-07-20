import cors from "cors"
import express from "express"
import path from "path"
import { fileURLToPath } from "url"
import authRoutes from "./routes/auth.js"
import studentsRoutes from "./routes/students.js"
import instructorsRoutes from "./routes/instructors.js"
import adminsRoutes from "./routes/admins.js"
import bookingsRoutes from "./routes/bookings.js"
import vacationsRoutes from "./routes/vacations.js"
import settingsRoutes from "./routes/settings.js"

const app = express()
const PORT = process.env.PORT || 3001

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const staticDir = path.resolve(__dirname, "../../dist")

app.use(cors())
app.use(express.json())

// ── API routes ──
app.use("/api/auth", authRoutes)
app.use("/api/students", studentsRoutes)
app.use("/api/instructors", instructorsRoutes)
app.use("/api/admins", adminsRoutes)
app.use("/api/bookings", bookingsRoutes)
app.use("/api/vacations", vacationsRoutes)
app.use("/api/settings", settingsRoutes)

// ── Health check ──
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" })
})

// ── Built frontend ──
app.use(express.static(staticDir))

// Fallback for React Router / client-side routes
app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(staticDir, "index.html"))
})

app.listen(PORT, () => {
  console.log(`Drive City API server running on http://localhost:${PORT}`)
})
