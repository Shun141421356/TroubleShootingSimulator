import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    if (req.method === 'GET') {
      const { scenario_id } = req.query
      const rows = scenario_id
        ? await sql`
            SELECT * FROM scores
            WHERE scenario_id = ${scenario_id}
            ORDER BY score DESC LIMIT 10
          `
        : await sql`SELECT * FROM scores ORDER BY score DESC LIMIT 50`
      return res.status(200).json(rows)
    }

    if (req.method === 'POST') {
      const { scenario_id, scenario_name, score, action_count, elapsed_seconds, correct } = req.body
      const rows = await sql`
        INSERT INTO scores (scenario_id, scenario_name, score, action_count, elapsed_seconds, correct)
        VALUES (${scenario_id}, ${scenario_name}, ${score}, ${action_count}, ${elapsed_seconds}, ${correct})
        RETURNING id, created_at
      `
      return res.status(201).json(rows[0])
    }

    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    console.error('scores API error:', err)
    return res.status(500).json({ error: err.message })
  }
}
