// Vercel Functions へのシンプルなAPIクライアント
// Supabase SDK の代わり

const BASE = '/api'

export const api = {
  // --- scenarios ---
  async getScenarios() {
    const res = await fetch(`${BASE}/scenarios`)
    if (!res.ok) throw new Error(`getScenarios: ${res.status}`)
    return res.json()
  },

  async saveScenario(name, yamlContent) {
    const res = await fetch(`${BASE}/scenarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, yaml_content: yamlContent }),
    })
    if (!res.ok) throw new Error(`saveScenario: ${res.status}`)
    return res.json()
  },

  async deleteScenario(id) {
    const res = await fetch(`${BASE}/scenarios?id=${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(`deleteScenario: ${res.status}`)
    return res.json()
  },

  // --- scores ---
  async saveScore(payload) {
    const res = await fetch(`${BASE}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(`saveScore: ${res.status}`)
    return res.json()
  },

  async getScores(scenarioId) {
    const url = scenarioId
      ? `${BASE}/scores?scenario_id=${encodeURIComponent(scenarioId)}`
      : `${BASE}/scores`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`getScores: ${res.status}`)
    return res.json()
  },
}
