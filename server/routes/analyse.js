import express from 'express'
import { analyseDocument } from '../services/claudeService.js'

const router = express.Router()

router.post('/', async (req, res) => {
  try {
    const { text, fileName } = req.body

    if (!text) {
      return res.status(400).json({ error: 'No text provided' })
    }

    // Send to Claude for analysis
    const insights = await analyseDocument(text, fileName)

    res.json({
      success: true,
      fileName,
      insights
    })

  } catch (error) {
    console.error('Analysis error:', error)
    res.status(500).json({ error: 'Failed to analyse document' })
  }
})

export default router