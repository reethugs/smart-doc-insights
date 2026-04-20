import Groq from 'groq-sdk'
import dotenv from 'dotenv'

dotenv.config({ path: '../../.env' })

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

export async function analyseDocument(text, fileName) {
  const prompt = `You are an expert document analyst. Analyse the following document and provide structured insights.

Document Name: ${fileName}

Document Content:
${text}

Please provide a detailed analysis in the following exact JSON format:
{
  "summary": "A clear 3-4 sentence summary of the entire document",
  "keyPoints": [
    "Key point 1",
    "Key point 2",
    "Key point 3",
    "Key point 4",
    "Key point 5"
  ],
  "sentiment": {
    "overall": "Positive / Negative / Neutral / Mixed",
    "score": "A percentage like 75% positive",
    "explanation": "Brief explanation of the sentiment"
  },
  "actionItems": [
    "Action item 1",
    "Action item 2",
    "Action item 3"
  ],
  "riskFlags": [
    "Risk or concern 1",
    "Risk or concern 2"
  ],
  "documentType": "What type of document this is",
  "wordCount": "Approximate word count",
  "mainTopics": [
    "Topic 1",
    "Topic 2",
    "Topic 3"
  ]
}

Return ONLY the JSON object, no extra text, no markdown backticks.`

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 1500
  })

  const rawText = response.choices[0].message.content

  // Clean and parse JSON
  const cleaned = rawText.replace(/```json|```/g, '').trim()
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/)

  if (!jsonMatch) {
    throw new Error('Could not parse Groq response')
  }

  return JSON.parse(jsonMatch[0])
}