import express, { type Request, type Response } from 'express'
import cors from 'cors'

const app: express.Application = express()

const CORS_ORIGINS = ['http://localhost:5173', 'http://localhost:3000']

app.use(cors({
  origin: CORS_ORIGINS,
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (req: Request, res: Response): void => {
  res.status(200).json({ success: true, message: 'ok' })
})

export const SOCKET_CORS_ORIGINS = CORS_ORIGINS

export default app
