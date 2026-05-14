// This file is kept for compatibility with the build system
// The actual Express server runs from api/server.ts

import { Hono } from "hono"

const app = new Hono()

// Health check endpoint
app.get("/api/health", (c) => c.json({ status: "ok" }))

// Proxy to Express server - this won't be used directly
app.all("/api/*", (c) => {
  return c.json({ message: "Express server runs separately on port 3001" })
})

export default app
