import express from 'express'
import Groq from 'groq-sdk'
import dotenv from 'dotenv'

dotenv.config({ path: '../../.env' })

const router = express.Router()
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

router.post('/', async (req, res) => {
  try {
    const { question, documentText, fileName } = req.body

    if (!question || !documentText) {
      return res.status(400).json({ error: 'Question and document text are required' })
    }

    const prompt = `You are a helpful document assistant. A user has uploaded a document and wants to ask questions about it.

Document Name: ${fileName}

Document Content:
${documentText}

User Question: ${question}

Please answer the question based only on the document content. Be clear, concise and helpful. If the answer is not found in the document, say so honestly.`

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 800
    })

    const answer = response.choices[0].message.content

    res.json({ success: true, answer })

  } catch (error) {
    console.error('Chat error:', error)
    res.status(500).json({ error: 'Failed to answer question' })
  }
})

export default router