import { useState, useEffect } from 'react'
import yaml from 'js-yaml'
import { api } from '../lib/api'
import { BUILTIN_YAML } from '../data/builtinScenarios'

export function useScenarios() {
  const [scenarios, setScenarios] = useState([])
  const [loading, setLoading] = useState(true)

  const loadAll = async () => {
    setLoading(true)
    const builtin = yaml.load(BUILTIN_YAML) || []

    let custom = []
    try {
      const rows = await api.getScenarios()
      custom = rows.map(row => {
        try {
          const parsed = yaml.load(row.yaml_content)
          return Array.isArray(parsed) ? parsed[0] : parsed
        } catch { return null }
      }).filter(Boolean)
    } catch (e) {
      console.warn('API unavailable, built-in only:', e.message)
    }

    setScenarios([...builtin, ...custom])
    setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  const saveScenario = async (scenarioObj) => {
    const yamlStr = yaml.dump([scenarioObj])
    await api.saveScenario(scenarioObj.name, yamlStr)
    await loadAll()
  }

  const deleteScenario = async (dbId) => {
    await api.deleteScenario(dbId)
    await loadAll()
  }

  return { scenarios, loading, saveScenario, deleteScenario, reload: loadAll }
}
