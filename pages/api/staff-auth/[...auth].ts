import type { NextApiRequest, NextApiResponse } from "next"
import { staffHandler } from "../../../lib/auth/handler"
import { localOrigin } from "../../../lib/auth/auth"

export const config = { api: { bodyParser: false } }

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store")
  if (req.headers.host !== new URL(localOrigin).host) return res.status(403).end()
  // Direct local development only. Replace any client-supplied rate limit identity.
  req.headers["x-staff-peer"] = req.socket.remoteAddress ?? "127.0.0.1"
  try {
    await staffHandler()(req, res)
  } catch {
    if (!res.headersSent) res.status(503).json({ error: "Authentication unavailable" })
    else res.end()
  }
}
