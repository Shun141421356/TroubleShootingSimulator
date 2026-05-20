export const BUILTIN_YAML = `
- id: s1
  name: "1. 突然の接続断"
  difficulty: easy
  description: "朝から顧客よりCPEのポートがダウンしていると連絡あり。昨夜まで正常稼働していた。"
  topoType: standard
  inventory: [パワーメータ, 可視光源, OTDR]
  actions:
    - id: a1
      label: "CPE→ローゼット 可視光確認"
      kind: check
      rtype: result
      result: "✓ ローゼット側から可視光確認。光は通過。CPE〜ローゼット間のパッチケーブルは正常。"
    - id: a2
      label: "ローゼット→MDF 可視光確認"
      kind: check
      rtype: warn
      result: "⚠ MDF側で可視光が届かない。インドアケーブルの断線を疑う。"
    - id: a3
      label: "OTDR実施（ローゼット端から）"
      kind: otdr
      rtype: result
      result: |
        📊 OTDR結果:
          45.3m地点: 大きな反射イベント（断線）
          損失 >30dB
          → 壁内45m付近でインドアケーブル断線の可能性大。
    - id: a4
      label: "PP側からパワーメータ測定"
      kind: power
      rtype: result
      result: "✓ PP側: -8.5dBm（正常）。NTT区間・PP側は正常。問題は顧客宅内側。"
    - id: a5
      label: "CPEポート状態確認"
      kind: check
      rtype: result
      result: |
        $ show int eth0
          Physical: DOWN / No light received
          → 光信号なし。ハード障害ではなく上流起因。
  choices:
    - "CPE〜ローゼット パッチケーブル断線"
    - "CPEポート故障"
    - "ローゼット〜MDF インドアケーブル断線"
    - "MDF〜PP NTT区間障害"
    - "事業者装置ポート障害"
    - "PPパッチケーブル断線"
  answerIndex: 2
  answer: "ローゼット〜MDF間 インドアケーブル断線（45m付近）"
  explanation: "OTDR測定で45.3m地点に断線イベントを検出。可視光でもローゼット〜MDF間で光が通らないことを確認。壁内でインドアケーブルが物理断線。張り替えが必要です。"

- id: s2
  name: "2. SFP不良疑い"
  difficulty: medium
  description: "事業者装置①から装置②への光通信が不安定。断続的にリンクアップ/ダウンを繰り返している。"
  topoType: mux
  inventory: [パワーメータ, 可視光源, OTDR, VeEX測定器]
  actions:
    - id: b1
      label: "装置①送信パワー測定"
      kind: power
      rtype: result
      result: "📊 装置①出力: -2.8dBm（仕様: 0〜-3dBm）→ 送信側正常。"
    - id: b2
      label: "装置②受信パワー測定"
      kind: power
      rtype: warn
      result: |
        ⚠ 装置②入力: -18.5dBm（正常: -5〜-15dBm）
          理論値: -10.8dBm に対し大幅低下。
    - id: b3
      label: "VeEX BER測定"
      kind: tool
      rtype: warn
      result: |
        📊 VeEX BER測定(10分):
          BER: 3.2×10⁻⁶ / Error Free: 52%
          → 大量ビットエラー。物理層に問題あり。
    - id: b4
      label: "装置①SFP受信パワー確認"
      kind: check
      rtype: warn
      result: |
        ⚠ 装置①SFP受信: -21.3dBm（仕様上限: -18dBm）
          受信感度超過。SFP劣化の可能性。予備SFPと交換推奨。
    - id: b5
      label: "予備SFPと交換テスト"
      kind: check
      rtype: result
      result: |
        ✓ SFP交換後:
          受信パワー: -19.8dBm（仕様内）
          VeEX再測定: BER < 10⁻¹²（正常）
          → SFP交換で安定。元SFPが劣化していた。
  choices:
    - "WDM光ファイバ断線"
    - "Mux/DeMuxポート障害"
    - "装置①SFP受信側劣化"
    - "装置②ポート設定ミス"
    - "パッチケーブルコネクタ汚染"
    - "DeMux出力コネクタ損傷"
  answerIndex: 2
  answer: "装置①のSFP受信側劣化"
  explanation: "VeEX測定で大量ビットエラー確認。装置①SFPの受信パワーが仕様上限超え。予備SFPへの交換で正常化。SFPモジュールの経年劣化による受光感度低下が原因。"

- id: s3
  name: "3. 配線ミス調査"
  difficulty: hard
  description: "工事後から特定顧客のみ通信不可。他顧客は正常。配線ミスの可能性あり。"
  topoType: standard
  inventory: [パワーメータ, 可視光源, OTDR, テスター]
  actions:
    - id: c1
      label: "CPE側 受信パワー確認"
      kind: power
      rtype: elog
      result: "❌ CPE受信: 光なし（N/A）。送信側から光が届いていない。"
    - id: c2
      label: "PP→MDF 可視光照射"
      kind: check
      rtype: warn
      result: |
        ⚠ PP側から照射。MDF全ポート確認→ Port 14から光。Port 13には光なし。
          → パッチケーブルが1ポートずれている可能性。
    - id: c3
      label: "MDF配線図と現状照合"
      kind: check
      rtype: warn
      result: |
        📋 配線図:
          Port 13: 顧客A（障害）→ ローゼット#A
          Port 14: 顧客B（正常）→ ローゼット#B
          現状: Port 13 未接続 / Port 14 ケーブル2本
          → 工事時にPort 13がPort 14に誤挿入。
    - id: c4
      label: "ローゼット側から可視光確認"
      kind: check
      rtype: result
      result: "✓ ローゼット#Aから照射→ MDF Port 13で確認。光通過。インドアケーブル自体は正常。"
    - id: c5
      label: "PPパッチケーブル挿入先確認"
      kind: check
      rtype: warn
      result: |
        🔍 PP目視:
          Port 13: 未挿入（空き）/ Port 14: 2本挿入（異常）
          工事記録確認→ Port番号を誤認し1ポートずれて挿入。
  choices:
    - "インドアケーブル断線"
    - "CPE機器不良"
    - "MDFポート接触不良"
    - "PPパッチケーブル誤挿入"
    - "事業者装置ポート障害"
    - "NTT区間障害"
  answerIndex: 3
  answer: "PPのパッチケーブル誤挿入（Port 13→14）"
  explanation: "可視光照射でPort 13に光が届かずPort 14から2本確認。PP目視でPort 13空き・Port 14に2本。工事時のパッチケーブル誤挿入が原因。"

- id: s4
  name: "4. CPE本体劣化"
  difficulty: medium
  description: "顧客からCPEのリンクランプが点滅しており、通信が極端に遅くなったと連絡あり。再起動しても改善しない。"
  topoType: standard
  inventory: [パワーメータ, 可視光源, OTDR, ノートPC]
  actions:
    - id: d1
      label: "CPE受信パワー確認"
      kind: power
      rtype: result
      result: "✓ CPE受信: -9.2dBm（正常範囲: -8〜-14dBm）。光信号自体は正常に届いている。"
    - id: d2
      label: "PP側からパワーメータ測定"
      kind: power
      rtype: result
      result: "✓ PP出力: -7.8dBm（正常）。NTT区間・PPまで正常。"
    - id: d3
      label: "CPE CLI ログ確認"
      kind: check
      rtype: warn
      result: |
        $ show log | grep error
          [ERR] FEC correctable errors: 1,842,311 (high!)
          [ERR] Temperature: 72°C (warning threshold: 70°C)
          [ERR] CPU usage: 98% sustained
          → 大量FECエラーと高温。CPUも高負荷。ハードウェア劣化を疑う。
    - id: d4
      label: "CPE本体を予備機と交換"
      kind: check
      rtype: result
      result: |
        ✓ CPE本体を予備機に交換:
          全パラメータ正常。通信速度完全復帰。
          → CPE本体（内蔵光モジュール含む）の経年劣化と判断。
    - id: d5
      label: "インドアケーブル OTDR確認"
      kind: otdr
      rtype: result
      result: "✓ OTDR: 全長38m、異常イベントなし。ケーブルは正常。"
  choices:
    - "インドアケーブル断線"
    - "パッチケーブル断線"
    - "NTT区間障害"
    - "CPE本体（光モジュール）劣化"
    - "事業者装置ポート障害"
    - "PPポート接触不良"
  answerIndex: 3
  answer: "CPE本体（内蔵光モジュール）の経年劣化"
  explanation: "受信パワーは正常値内にもかかわらずCLIログで大量FECエラーと高温を確認。CPE本体交換により正常復帰。CPE内蔵光モジュールの経年劣化による受光感度低下が原因。"

- id: s5
  name: "5. CPE電源ケーブル劣化"
  difficulty: easy
  description: "顧客からCPEの電源ランプが突然消えて通信不可になったと連絡。再起動を試みてもすぐ電源が落ちる。"
  topoType: standard
  inventory: [パワーメータ, 可視光源, テスター]
  actions:
    - id: e1
      label: "CPE電源ランプ目視確認"
      kind: check
      rtype: elog
      result: "❌ CPE電源ランプ: 消灯。電源ボタンを押しても数秒後に落ちる。→ 電源系統に問題あり。"
    - id: e2
      label: "テスターでACアダプタ電圧測定"
      kind: check
      rtype: warn
      result: |
        ⚠ ACアダプタ出力:
          無負荷時: 12.1V（正常）
          負荷時: 8.3V（公称12V、大幅降下）
          → ACアダプタ内部劣化。負荷時に電圧が保持できない。
    - id: e3
      label: "コンセント・タップ電圧確認"
      kind: check
      rtype: result
      result: "✓ コンセント: AC100.2V（正常）/ 電源タップ: AC99.8V（正常）。商用電源側は問題なし。"
    - id: e4
      label: "予備ACアダプタで動作確認"
      kind: check
      rtype: result
      result: |
        ✓ 予備ACアダプタに交換:
          CPE電源ランプ: 点灯（緑）/ 起動完了。通信正常復帰。
          → 元のACアダプタの内部断線・劣化が原因と確定。
  choices:
    - "インドアケーブル断線"
    - "CPEポート故障"
    - "CPE ACアダプタ（電源ケーブル）劣化"
    - "NTT区間障害"
    - "コンセント・電源タップ不良"
    - "事業者装置ポート障害"
  answerIndex: 2
  answer: "CPE ACアダプタ（電源ケーブル）の内部劣化"
  explanation: "テスターで負荷時の電圧降下を確認。予備ACアダプタに交換することで正常起動を確認。経年劣化によるACアダプタ内部コンデンサ劣化が原因。"

- id: s6
  name: "6. NTT区間の障害"
  difficulty: easy
  description: "複数顧客から同時に通信不可の連絡あり。いずれも同じ局から引き込まれているエリア。"
  topoType: standard
  isNttScenario: true
  inventory: [パワーメータ, 可視光源, OTDR]
  actions:
    - id: f1
      label: "複数顧客状況確認"
      kind: check
      rtype: warn
      result: |
        📋 影響顧客確認:
          顧客A: 断 / 顧客B: 断 / 顧客C: 断
          顧客D（別局）: 正常
          → 同一局からの顧客が一斉に断。局間区間の障害を疑う。
    - id: f2
      label: "PP側からパワーメータ測定"
      kind: power
      rtype: elog
      result: "❌ PP側: 光なし（0 signal）。NTT側から光が来ていない。NTT区間の障害と判断。"
    - id: f3
      label: "事業者装置側ログ確認"
      kind: check
      rtype: elog
      result: |
        $ show alarm
          [CRIT] Upstream port: LOS (Loss of Signal)
          [CRIT] Multiple ONT offline detected
          → 上流からの光信号ロス。NTT OLT側または区間ファイバの障害。
    - id: f4
      label: "OTDR実施（PP端から）"
      kind: otdr
      rtype: elog
      result: |
        📊 OTDR結果:
          3m以降: 反射なし（光が全く戻らない）
          → NTT側の接続点またはその先で完全断線。自社設備ではない。
    - id: f5
      label: "NTTに障害連絡（完了）"
      kind: ntt
      rtype: ntt
      result: "📞 NTTフォームに起票完了。NTTの復旧作業を待ちます。"
  choices:
    - "顧客宅内インドアケーブル断線"
    - "CPE複数同時故障"
    - "NTT区間の障害"
    - "事業者装置の障害"
    - "PPパッチケーブル断線"
    - "Mux故障"
  answerIndex: 2
  answer: "NTT区間の光ファイバ障害"
  explanation: "同一局配下の複数顧客が同時断。PP側でパワーゼロ、事業者装置でLOSアラーム、OTDRで3m先から反射なし。すべてNTT区間の障害を示している。NTTへの連絡で対応完了。"

- id: s7
  name: "7. パッチケーブル劣化"
  difficulty: easy
  description: "CPEは起動しているがリンクランプが点滅。断続的に切断と接続を繰り返している。"
  topoType: standard
  inventory: [パワーメータ, 可視光源, テスター]
  actions:
    - id: g1
      label: "CPE受信パワー確認"
      kind: power
      rtype: warn
      result: |
        ⚠ CPE受信パワー:
          測定値が -14〜-22dBm で激しく変動。
          → 接触不良または劣化コネクタを疑う。
    - id: g2
      label: "CPE〜ローゼット パッチケーブル目視"
      kind: check
      rtype: warn
      result: |
        🔍 パッチケーブル目視:
          コネクタ部分にひびあり。ブーツが割れており、コアが露出している可能性。
          → 物理的損傷のあるパッチケーブルを特定。
    - id: g3
      label: "コネクタ清掃後パワー再測定"
      kind: power
      rtype: warn
      result: "⚠ 清掃後も -15〜-21dBm で変動。汚染ではなくコネクタ自体の劣化と判断。"
    - id: g4
      label: "予備パッチケーブルに交換"
      kind: check
      rtype: result
      result: |
        ✓ 予備パッチケーブルに交換後:
          受信パワー: -9.5dBm（安定）/ リンクランプ: 緑点灯
          通信正常復帰。→ 元のパッチケーブルのコネクタ劣化が原因と確定。
    - id: g5
      label: "ローゼット→MDF 可視光確認"
      kind: check
      rtype: result
      result: "✓ ローゼット〜MDF間: 可視光通過確認。インドアケーブルは正常。"
  choices:
    - "インドアケーブル断線"
    - "CPEポート故障"
    - "CPE〜ローゼット パッチケーブル劣化"
    - "NTT区間障害"
    - "事業者装置ポート障害"
    - "コネクタ汚染"
  answerIndex: 2
  answer: "CPE〜ローゼット間 パッチケーブルのコネクタ劣化"
  explanation: "受信パワーが激しく変動。パッチケーブル目視でコネクタブーツにひびを確認。清掃後も変動が続いたため劣化と判断。予備ケーブルへの交換で正常復帰。"

- id: s8
  name: "8. 2芯テレコ（Mux/DeMux）"
  difficulty: hard
  description: "Mux/DeMux構成で、装置①②間のリンクが全く上がらない。新規工事直後に発生。"
  topoType: mux
  inventory: [パワーメータ, 可視光源, OTDR]
  actions:
    - id: h1
      label: "装置①送信パワー測定"
      kind: power
      rtype: result
      result: "✓ 装置①送信: -2.5dBm（正常）。送信側は問題なし。"
    - id: h2
      label: "装置②受信パワー確認"
      kind: power
      rtype: elog
      result: "❌ 装置②受信: 光なし（N/A）。装置①からの光が装置②に届いていない。"
    - id: h3
      label: "装置②送信パワー確認"
      kind: power
      rtype: result
      result: "✓ 装置②送信: -2.7dBm（正常）。装置②の送信は正常。"
    - id: h4
      label: "装置①受信パワー確認"
      kind: power
      rtype: elog
      result: "❌ 装置①受信: 光なし（N/A）。双方向で光なし。"
    - id: h5
      label: "Mux/DeMux間の2芯ファイバを目視"
      kind: check
      rtype: warn
      result: |
        🔍 2芯ファイバ確認:
          工事記録と照合→ A芯とB芯が逆に接続されている（テレコ）。
          正しくは A→A、B→B のストレート接続が必要。
    - id: h6
      label: "2芯ファイバ入替え（テレコ修正）"
      kind: check
      rtype: result
      result: |
        ✓ A芯・B芯を正しい向きに接続し直し:
          装置①受信: -9.1dBm（正常）/ 装置②受信: -8.8dBm（正常）
          双方向リンクアップ。通信正常。→ 2芯テレコが原因と確定。
  choices:
    - "Mux/DeMux機器故障"
    - "装置①SFP不良"
    - "Mux〜DeMux間 2芯ファイバのテレコ"
    - "装置②設定ミス"
    - "パッチケーブル断線"
    - "WDM波長設定ミス"
  answerIndex: 2
  answer: "Mux〜DeMux間 2芯ファイバのテレコ（A/B逆接続）"
  explanation: "双方向で光が届かない症状。目視でA芯B芯が逆接続（テレコ）と判明。正しい向きに接続し直すことで双方向リンクアップ。新規工事時の接続ミスが原因。"
`
