import { useState } from 'react'
import { api } from '../lib/api'

export function useScores() {
  const [scores, setScores] = useState([])

  const saveScore = async ({ scenarioId, scenarioName, score, actionCount, elapsed, correct }) => {
    try {
      await api.saveScore({
        scenario_id: scenarioId,
        scenario_name: scenarioName,
        score,
        action_count: actionCount,
        elapsed_seconds: elapsed,
        correct,
      })
    } catch (e) {
      console.warn('Score save failed:', e.message)
    }
  }

  const loadScores = async (scenarioId) => {
    try {
      const data = await api.getScores(scenarioId)
      setScores(data)
    } catch (e) {
      console.warn('Score load failed:', e.message)
    }
  }

  return { scores, saveScore, loadScores }
}
