import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL)

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT id, name, yaml_content, created_at
        FROM scenarios
        ORDER BY created_at ASC
      `
      return res.status(200).json(rows)
    }

    if (req.method === 'POST') {
      const { name, yaml_content } = req.body
      if (!name || !yaml_content) {
        return res.status(400).json({ error: 'name and yaml_content are required' })
      }
      const rows = await sql`
        INSERT INTO scenarios (name, yaml_content)
        VALUES (${name}, ${yaml_content})
        RETURNING id, name, created_at
      `
      return res.status(201).json(rows[0])
    }

    if (req.method === 'DELETE') {
      const { id } = req.query
      if (!id) return res.status(400).json({ error: 'id is required' })
      await sql`DELETE FROM scenarios WHERE id = ${id}`
      return res.status(200).json({ deleted: true })
    }

    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    console.error('scenarios API error:', err)
    return res.status(500).json({ error: err.message })
  }
}
