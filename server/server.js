import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import uploadRouter from './routes/upload.js'
import analyseRouter from './routes/analyse.js'
import chatRouter from './routes/chat.js'

dotenv.config({ path: '../.env' })

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json({ limit: '10mb' }))

// Routes
app.use('/api/upload', uploadRouter)
app.use('/api/analyse', analyseRouter)
app.use('/api/chat', chatRouter)

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Smart Doc Insights API is running!' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})