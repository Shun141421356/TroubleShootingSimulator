import { useState, useRef, useEffect } from 'react'
import { useScenarios } from './hooks/useScenarios'
import { useScores } from './hooks/useScores'
import { TopologySvg } from './components/TopologySvg'
import { ScenarioEditor } from './components/ScenarioEditor'

const INV_ICONS = { 'パワーメータ': '⚡', '可視光源': '🔴', 'OTDR': '📡', 'VeEX測定器': '🖥', 'テスター': '🔧', 'ノートPC': '💻' }
const INV_DESC = { 'パワーメータ': '光パワー測定', '可視光源': '断線・経路確認', 'OTDR': '距離・損失・イベント', 'VeEX測定器': 'BER測定', 'テスター': '通導・配線確認', 'ノートPC': 'CLI操作' }
const KIND_CLS = { otdr: 'tool', tool: 'tool', power: 'tool', ntt: 'ntt-btn' }
const DIFF_LABEL = { easy: 'EASY', medium: 'MEDIUM', hard: 'HARD' }

export default function App() {
  const { scenarios, loading, saveScenario } = useScenarios()
  const { saveScore } = useScores()

  const [tab, setTab] = useState('game') // 'game' | 'editor'
  const [current, setCurrent] = useState(null)
  const [usedActs, setUsedActs] = useState(new Set())
  const [actCount, setActCount] = useState(0)
  const [score, setScore] = useState(1000)
  const [logs, setLogs] = useState([{ type: 'system', label: 'ゲーム開始', text: 'TroubleShootingGame へようこそ。\nシナリオを選択して調査を開始してください。' }])
  const [memo, setMemo] = useState('')
  const [solveOpen, setSolveOpen] = useState(false)
  const [selAnswer, setSelAnswer] = useState(null)
  const [result, setResult] = useState(null)   // { ok, message, answer, stats }
  const [nttEnd, setNttEnd] = useState(null)   // { stats }
  const startTimeRef = useRef(null)
  const logBottomRef = useRef(null)

  useEffect(() => {
    logBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const addLog = (type, label, text) => {
    setLogs(prev => [...prev, { type, label, text, ts: new Date().toLocaleTimeString('ja-JP') }])
  }

  const loadScenario = (id) => {
    const s = scenarios.find(x => x.id === id)
    if (!s) return
    setCurrent(s)
    setUsedActs(new Set())
    setActCount(0)
    setScore(1000)
    setSelAnswer(null)
    setResult(null)
    setNttEnd(null)
    startTimeRef.current = Date.now()
    setLogs([{ type: 'system', label: 'シナリオ開始', text: s.description + '\n\n調査を開始してください。', ts: new Date().toLocaleTimeString('ja-JP') }])
  }

  const doAction = (action) => {
    if (usedActs.has(action.id)) return
    const newUsed = new Set(usedActs)
    newUsed.add(action.id)
    setUsedActs(newUsed)
    const newCount = actCount + 1
    setActCount(newCount)
    const newScore = Math.max(0, score - 40)
    setScore(newScore)
    addLog('action', 'アクション', action.label)
    setTimeout(() => {
      if (action.kind === 'ntt') {
        addLog('ntt', 'NTT連絡', action.result)
        setTimeout(() => {
          const elapsed = Math.round((Date.now() - startTimeRef.current) / 1000)
          setNttEnd({ stats: `操作数: ${newCount} | 所要時間: ${elapsed}秒 | スコア: ${newScore + 300}` })
        }, 400)
      } else {
        addLog(action.rtype || 'result', '調査結果', action.result)
      }
    }, 300)
  }

  const submitAnswer = async () => {
    if (selAnswer === null) return
    setSolveOpen(false)
    const ok = selAnswer === current.answerIndex
    const elapsed = Math.round((Date.now() - startTimeRef.current) / 1000)
    const finalScore = ok ? score + 200 : Math.max(0, score - 300)
    setResult({
      ok,
      message: current.explanation,
      answer: current.answer,
      stats: `操作数: ${actCount} | 所要時間: ${elapsed}秒 | スコア: ${finalScore}`
    })
    await saveScore({
      scenarioId: current.id, scenarioName: current.name,
      score: finalScore, actionCount: actCount, elapsed, correct: ok
    })
  }

  const restart = () => {
    setCurrent(null); setUsedActs(new Set()); setActCount(0); setScore(1000)
    setResult(null); setNttEnd(null); setSelAnswer(null)
    setLogs([{ type: 'system', label: 'リセット', text: 'シナリオを選択して再開してください。', ts: new Date().toLocaleTimeString('ja-JP') }])
  }

  const handleEditorSave = async (scenario) => {
    await saveScenario(scenario)
    setTab('game')
    setTimeout(() => loadScenario(scenario.id), 300)
  }

  const logTypeCls = { system: 'le-system', action: 'le-action', result: 'le-result', warn: 'le-warn', elog: 'le-elog', ntt: 'le-ntt' }

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <span className="logo">▶ TroubleShootingGame</span>
        {current && <span className="hbadge">{current.name}</span>}
        {current && <span className={`hbadge diff-${current.difficulty}`}>{DIFF_LABEL[current.difficulty]}</span>}
        <span style={{ flex: 1 }} />
        <button className={`tab-btn ${tab === 'game' ? 'active' : ''}`} onClick={() => setTab('game')}>ゲーム</button>
        <button className={`tab-btn ${tab === 'editor' ? 'active' : ''}`} onClick={() => setTab('editor')}>＋ シナリオ追加</button>
        <span style={{ flex: 1 }} />
        <span className="score-badge">スコア: {score}</span>
        <span className="hbadge">操作: {actCount}</span>
      </header>

      {/* GAME TAB */}
      {tab === 'game' && (
        <div className="main">
          {/* LEFT */}
          <aside className="left-panel">
            <div className="psec">
              <div className="ptitle">シナリオ</div>
              {loading ? (
                <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>読み込み中...</div>
              ) : (
                <select className="sc-sel" onChange={e => loadScenario(e.target.value)} value={current?.id || ''}>
                  <option value="">-- 選択 --</option>
                  {scenarios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              )}
            </div>
            <div className="topo-wrap">
              <div className="ptitle">ネットワーク構成</div>
              <div className="topo-box">
                <TopologySvg scenario={current} width={230} height={55} />
              </div>
            </div>
            <div className="psec">
              <div className="ptitle">所持品</div>
              <div className="inv-list">
                {(current?.inventory || []).map(item => (
                  <div key={item} className="inv-item">
                    <span>{INV_ICONS[item] || '🔧'}</span>
                    <div>
                      <div style={{ fontWeight: 500 }}>{item}</div>
                      <div style={{ fontSize: 9, color: 'var(--text3)' }}>{INV_DESC[item] || ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* CENTER */}
          <div className="center-panel">
            <div className="log-area">
              {logs.map((log, i) => (
                <div key={i} className={`le ${logTypeCls[log.type] || 'le-result'}`}>
                  {log.ts && <div className="lt">{log.ts}</div>}
                  <div className="ll">{log.label}</div>
                  <div className="lx">{log.text}</div>
                </div>
              ))}
              <div ref={logBottomRef} />
            </div>
            <div className="actions-panel">
              <div className="atitle">アクション</div>
              <div className="act-btns">
                {!current && <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>シナリオを選択してください</span>}
                {current?.actions.map(a => (
                  <button
                    key={a.id}
                    className={`ab ${KIND_CLS[a.kind] || ''} ${usedActs.has(a.id) ? 'used' : ''}`}
                    onClick={() => doAction(a)}
                    disabled={usedActs.has(a.id)}
                  >{a.label}</button>
                ))}
                {current && (
                  <button className="ab solve" onClick={() => { setSelAnswer(null); setSolveOpen(true) }}>🔍 原因を特定する</button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="right-panel">
            <div className="psec"><div className="ptitle">調査メモ</div></div>
            <textarea
              className="memo-ta"
              value={memo}
              onChange={e => setMemo(e.target.value)}
              placeholder={'気になる情報をメモ\n\n例:\n- CPE-ローゼット: OK\n- OTDR 45m地点 反射\n→ インドアケーブル断線？'}
            />
          </div>
        </div>
      )}

      {/* EDITOR TAB */}
      {tab === 'editor' && (
        <div className="editor-wrap">
          <ScenarioEditor onSave={handleEditorSave} onCancel={() => setTab('game')} />
        </div>
      )}

      {/* SOLVE MODAL */}
      {solveOpen && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setSolveOpen(false)}>
          <div className="modal">
            <h2>🔍 問題箇所を特定する</h2>
            <p style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 8, fontFamily: 'var(--mono)' }}>調査結果をもとに障害原因を選択してください</p>
            <div className="solve-opts">
              {current?.choices.map((c, i) => (
                <button key={i} className={`sopt ${selAnswer === i ? 'sel' : ''}`} onClick={() => setSelAnswer(i)}>{c}</button>
              ))}
            </div>
            <div className="mbtns">
              <button className="mbtn cancel" onClick={() => setSolveOpen(false)}>キャンセル</button>
              <button className="mbtn ok" onClick={submitAnswer} disabled={selAnswer === null}>確定</button>
            </div>
          </div>
        </div>
      )}

      {/* RESULT */}
      {result && (
        <div className="overlay">
          <div className={`res-card ${result.ok ? 'ok' : 'ng'}`}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>{result.ok ? '🎉' : '❌'}</div>
            <div className="res-title">{result.ok ? 'CORRECT！' : 'INCORRECT'}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8, lineHeight: 1.6 }}>{result.message}</div>
            <div className="res-ans">正解: {result.answer}</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', marginBottom: 14 }}>{result.stats}</div>
            <button className="res-rbtn" onClick={restart}>別のシナリオに挑戦</button>
          </div>
        </div>
      )}

      {/* NTT END */}
      {nttEnd && (
        <div className="overlay">
          <div className="ntt-card">
            <div style={{ fontSize: 44, marginBottom: 10 }}>📞</div>
            <h2>NTTに連絡して完了！</h2>
            <p>NTT区間での障害と判断し、NTTフォームに起票しました。<br />事業者側の対応は完了です。あとはNTT修復を待ちます。</p>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', margin: '10px 0 14px' }}>{nttEnd.stats}</div>
            <button className="ntt-rbtn" onClick={restart}>別のシナリオに挑戦</button>
          </div>
        </div>
      )}
    </div>
  )
}
