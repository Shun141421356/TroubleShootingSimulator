import { useState } from 'react'
import { TopologySvg } from './TopologySvg'

const ALL_INVENTORY = ['パワーメータ', '可視光源', 'OTDR', 'VeEX測定器', 'テスター', 'ノートPC']

const emptyAction = () => ({ _key: Math.random(), label: '', kind: 'check', rtype: 'result', result: '' })
const emptyChoice = () => ({ _key: Math.random(), text: '' })

export function ScenarioEditor({ onSave, onCancel }) {
  const [name, setName] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [description, setDescription] = useState('')
  const [topoType, setTopoType] = useState('standard')
  const [customNodes, setCustomNodes] = useState('')
  const [inventory, setInventory] = useState(['パワーメータ', '可視光源', 'OTDR'])
  const [actions, setActions] = useState([emptyAction()])
  const [choices, setChoices] = useState([emptyChoice(), emptyChoice(), emptyChoice()])
  const [answerIndex, setAnswerIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [explanation, setExplanation] = useState('')
  const [isNtt, setIsNtt] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const previewScenario = {
    topoType,
    customNodes: customNodes.split(',').map(s => s.trim()).filter(Boolean)
  }

  const toggleInv = (item) => {
    setInventory(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item])
  }

  const updateAction = (key, field, val) => {
    setActions(prev => prev.map(a => a._key === key ? { ...a, [field]: val } : a))
  }
  const removeAction = (key) => setActions(prev => prev.filter(a => a._key !== key))
  const addAction = () => setActions(prev => [...prev, emptyAction()])

  const updateChoice = (key, val) => {
    setChoices(prev => prev.map(c => c._key === key ? { ...c, text: val } : c))
  }
  const removeChoice = (key) => setChoices(prev => prev.filter(c => c._key !== key))
  const addChoice = () => setChoices(prev => [...prev, emptyChoice()])

  const handleSave = async () => {
    if (!name.trim()) { setError('シナリオ名を入力してください'); return }
    const validActions = actions.filter(a => a.label.trim())
    if (validActions.length === 0) { setError('アクションを1つ以上追加してください'); return }
    const validChoices = choices.filter(c => c.text.trim())
    if (validChoices.length < 2) { setError('選択肢を2つ以上追加してください'); return }

    setSaving(true)
    setError('')
    const scenario = {
      id: 'custom-' + Date.now(),
      name: name.trim(),
      difficulty,
      description: description.trim(),
      topoType,
      ...(topoType === 'custom' ? { customNodes: customNodes.split(',').map(s => s.trim()).filter(Boolean) } : {}),
      inventory,
      isNttScenario: isNtt,
      actions: validActions.map((a, i) => ({
        id: `ca-${Date.now()}-${i}`,
        label: a.label, kind: a.kind, rtype: a.rtype, result: a.result
      })),
      choices: validChoices.map(c => c.text),
      answerIndex: Math.min(answerIndex, validChoices.length - 1),
      answer: answer.trim() || validChoices[answerIndex]?.text || '',
      explanation: explanation.trim(),
    }
    try {
      await onSave(scenario)
    } catch (e) {
      setError('保存に失敗しました: ' + e.message)
      setSaving(false)
    }
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '14px', background: 'var(--bg)', display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* 基本情報 */}
      <EdSection title="📋 基本情報">
        <Row label="シナリオ名"><input className="ei" value={name} onChange={e => setName(e.target.value)} placeholder="例: SFP不良疑い" /></Row>
        <Row label="難易度">
          <select className="es" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </Row>
        <Row label="概要説明"><textarea className="eta" value={description} onChange={e => setDescription(e.target.value)} placeholder="プレイヤーに最初に表示される状況説明" /></Row>
        <Row label="NTT連絡エンド">
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
            <input type="checkbox" checked={isNtt} onChange={e => setIsNtt(e.target.checked)} style={{ accentColor: 'var(--blue)' }} />
            NTTに連絡して完了するシナリオ
          </label>
        </Row>
      </EdSection>

      {/* トポロジー */}
      <EdSection title="🗺 ネットワーク構成">
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 10 }}>
          {[['standard', '標準構成', 'CPE-ローゼット-MDF-PP-装置'], ['mux', 'Mux/DeMux構成', '装置①-Mux-DeMux-装置②'], ['custom', 'カスタム', 'ノード名を手動入力']].map(([val, label, sub]) => (
            <label key={val} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
              <input type="radio" name="topo-ed" value={val} checked={topoType === val} onChange={() => setTopoType(val)} style={{ accentColor: 'var(--blue)' }} />
              <span>{label}<br /><span style={{ fontSize: 10, color: 'var(--text3)' }}>{sub}</span></span>
            </label>
          ))}
        </div>
        {topoType === 'custom' && (
          <Row label="ノード(カンマ区切)">
            <input className="ei" value={customNodes} onChange={e => setCustomNodes(e.target.value)} placeholder="CPE,ローゼット,MDF,PP,事業者装置" />
          </Row>
        )}
        <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 4, padding: 6 }}>
          <TopologySvg scenario={previewScenario} width={220} height={50} />
        </div>
      </EdSection>

      {/* 所持品 */}
      <EdSection title="🎒 所持品">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ALL_INVENTORY.map(item => (
            <label key={item} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, cursor: 'pointer' }}>
              <input type="checkbox" checked={inventory.includes(item)} onChange={() => toggleInv(item)} style={{ accentColor: 'var(--green)' }} />
              {item}
            </label>
          ))}
        </div>
      </EdSection>

      {/* アクション */}
      <EdSection title="⚡ アクション">
        {actions.map((a, idx) => (
          <div key={a._key} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 4, padding: 8, marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text3)', background: 'var(--bg4)', border: '1px solid var(--border)', padding: '1px 5px', borderRadius: 2 }}>アクション {idx + 1}</span>
              <button onClick={() => removeAction(a._key)} style={{ marginLeft: 'auto', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--red)', background: 'transparent', border: '1px solid var(--red2)', padding: '1px 7px', borderRadius: 3, cursor: 'pointer' }}>削除</button>
            </div>
            <Row label="ボタン名"><input className="ei" value={a.label} onChange={e => updateAction(a._key, 'label', e.target.value)} placeholder="例: OTDR実施" /></Row>
            <Row label="種別">
              <select className="es" value={a.kind} onChange={e => updateAction(a._key, 'kind', e.target.value)}>
                <option value="check">確認（check）</option>
                <option value="power">パワー測定（power）</option>
                <option value="otdr">OTDR（otdr）</option>
                <option value="tool">測定器（tool）</option>
                <option value="ntt">NTT連絡エンド（ntt）</option>
              </select>
            </Row>
            <Row label="結果テキスト"><textarea className="eta" value={a.result} onChange={e => updateAction(a._key, 'result', e.target.value)} placeholder="プレイヤーに表示される調査結果" /></Row>
            <Row label="結果タイプ">
              <select className="es" value={a.rtype} onChange={e => updateAction(a._key, 'rtype', e.target.value)}>
                <option value="result">正常（緑）</option>
                <option value="warn">警告（橙）</option>
                <option value="elog">エラー（赤）</option>
              </select>
            </Row>
          </div>
        ))}
        <button onClick={addAction} style={{ width: '100%', fontFamily: 'var(--mono)', fontSize: 10, padding: 5, background: 'transparent', border: '1px dashed var(--border2)', color: 'var(--text3)', borderRadius: 4, cursor: 'pointer' }}>＋ アクションを追加</button>
      </EdSection>

      {/* 選択肢 */}
      <EdSection title="🔍 選択肢と正解">
        <p style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 8, fontFamily: 'var(--mono)' }}>● が正解。ラジオボタンをクリックして正解を設定してください。</p>
        {choices.map((c, idx) => (
          <div key={c._key} style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 5 }}>
            <input type="radio" name="correct-ed" checked={answerIndex === idx} onChange={() => setAnswerIndex(idx)} style={{ accentColor: 'var(--green)', width: 14, height: 14, cursor: 'pointer', flexShrink: 0 }} />
            <input className="ei" style={{ flex: 1 }} value={c.text} onChange={e => updateChoice(c._key, e.target.value)} placeholder={`選択肢 ${idx + 1}`} />
            <button onClick={() => removeChoice(c._key)} style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--red)', background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px 4px' }}>✕</button>
          </div>
        ))}
        <button onClick={addChoice} style={{ width: '100%', fontFamily: 'var(--mono)', fontSize: 10, padding: 5, background: 'transparent', border: '1px dashed var(--border2)', color: 'var(--text3)', borderRadius: 4, cursor: 'pointer', marginBottom: 10 }}>＋ 選択肢を追加</button>
        <Row label="正解ラベル"><input className="ei" value={answer} onChange={e => setAnswer(e.target.value)} placeholder="例: インドアケーブル断線（45m地点）" /></Row>
        <Row label="解説文"><textarea className="eta" value={explanation} onChange={e => setExplanation(e.target.value)} placeholder="正解後に表示する解説文" /></Row>
      </EdSection>

      {error && <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--red)', background: 'rgba(248,81,73,0.1)', border: '1px solid var(--red2)', borderRadius: 4, padding: '8px 10px' }}>{error}</div>}

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={onCancel} style={{ flex: 1, fontFamily: 'var(--mono)', fontSize: 12, padding: 9, background: 'transparent', border: '1px solid var(--border)', color: 'var(--text2)', borderRadius: 5, cursor: 'pointer' }}>キャンセル</button>
        <button onClick={handleSave} disabled={saving} style={{ flex: 2, fontFamily: 'var(--mono)', fontSize: 12, padding: 9, background: 'rgba(35,134,54,0.2)', border: '1px solid var(--green2)', color: 'var(--green)', borderRadius: 5, cursor: 'pointer', fontWeight: 600 }}>
          {saving ? '保存中...' : '✓ シナリオをゲームに追加'}
        </button>
      </div>
    </div>
  )
}

function EdSection({ title, children }) {
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: 12 }}>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600, color: 'var(--blue)', marginBottom: 10, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>{title}</div>
      {children}
    </div>
  )
}

function Row({ label, children }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', whiteSpace: 'nowrap', paddingTop: 6, minWidth: 80 }}>{label}</span>
      {children}
    </div>
  )
}
