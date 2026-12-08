# ROADMAP.md — 開発方針と進捗（再開用）

> 新機能の開発順・進捗・決定事項を「次に再開しやすい形」でまとめた生きたドキュメント。
> 案出しの元ネタは [draft-ideas.md](./draft-ideas.md)、設計判断の背景は [DEVELOPMENT.md](./DEVELOPMENT.md)。
> このファイルは進捗に合わせて更新する（完了したらチェックを入れ、次フェーズの着手メモを足す）。

## 不可侵の前提（全フェーズ共通）
- **単一 `index.html` / Vanilla JS**。外部ライブラリ・CDN・実行時fetchを増やさない（静的・自己完結）。
- Firebase RTDB 無料枠（同時接続〜50）。スキーマは**追加のみ**で後方互換厳守。既存武器エントリ不変。
- 本番は **Vercel**（main へ push＝本番反映）、試験は **GitHub Pages**（`codex/pages-preview` ブランチ・サブパス配信 → **相対パス**）。詳細は CLAUDE.md「配信と開発フロー」。
- 改行は LF（`.gitattributes`）。
- 検証は「`node --check` 構文 + 純粋ロジックのnode単体テスト + ローカル配信 + 手動スモーク（`docs/manual-smoke-checklist.md`）」。単体テストは `node --test tests/*.test.js`（2026-11-20 時点 173件）で、CI でも実行。

## オーナーの方針（draft-ideas.md 各節への判断・2026-06 時点）
- §1 ジャンルBAN: **採用**（代表者BAN限定）。個人BAN対応はしない。
- §2 新ピック: **ガチャ/運命ピック・ドラフト後トレードを採用**。オークション/ブラインド入替は保留、ミラー禁止・カテゴリミラー・カウンター公開・スティールは不採用。
- §3 お題系: **お題カード・縛りルーレットを採用**。ハンデは“あれば程度”。
- §4 連戦: **全部採用**＋「**負けチームがルール設定**できる」を追加。
- §5 共有/履歴: 大半は後回し。**BAN/ピック回数の統計**は将来やってよい。
- §6 グリッド検索/フィルタ: UI様子見で保留（負債が出たら）。
- §7 演出: 後回し。

---

## フェーズ計画と進捗

### ✅ Phase 1 — ジャンルBAN拡張（完了）
コミット: `22df9cc`(画像) → `b3188aa`(本体) → `b833735`(ジャンル別BAN数/表示条件) → `f8d7064`(代表画像)
- [x] サブ/スペシャルのアイコンを leanny から同梱（`images/subspe/` 33枚、`scripts/4_download_subspecial.py`）。`SUBSPE_IMG_MAP`（名前→ファイル）。
- [x] 武器種/サブ/スペシャル単位のBAN。**代表者BAN限定**（個人ピック×個人BANでは無効）。
- [x] BANグリッド上部に粒度タブ `[ブキ][サブ][スペシャル][武器種]`、アイコン付きタイルを2タップ確定（武器BANと同操作）。
- [x] **ジャンル別BAN数**：`banGenres={cat,sub,special}`（件数）。武器BAN(bc)とは**別枠**で各上限独立。総スロット=bc+各ジャンル。
- [x] 設定行の表示制御：代表者BAN/代表者ピック/相手ピックのときだけ表示。
- [x] 武器種タイルの**代表ブキ画像を指定**（`CAT_REP_KEY`：シューター=スプラシューター 等）。
- [x] 除外（グリッド/ピック/タイマー自動補完）・結果画面/結果画像・残り内訳ヒント対応。
- **未決（次回確認候補）**: ジャンルBAN数は現状「**必須数**」（その数だけ必ずBANする）。「**最大N（任意）**」にしたい場合は完了条件の作り直しが要る。
- **2026-06-26 調整（オーナー指示）**: ①**相手ピック（enemy）ではジャンルBANを廃止**＝設定枠を非表示（マルチ `updateBanGenreRowVisibility` / ソロ `onSoloPickModeChange`）＋`buildAndStartDraft` で enemy は banGenres を 0 強制。②**個人ピック×個人BANで味方の送信済みBANをグリッドにも共有表示**（`renderGrid` の `teammateBanSet`＝自チーム `bannerIds`×`pending_bans` から構築、破線枠＋「味方」バッジ・タップ不可。相手のBANは伏せたまま。`subscribeIndividualBans` がBAN中に `renderGrid` 追加呼び出し）。検証: 単体11件パス（`scratchpad/banshare.test.mjs` 相当）。
- **2026-06-27 バグ修正（オーナー報告）**: 武器BAN「BANなし(0)」＋ジャンルBANのみだと**BANフェーズがスキップ**され、マルチでは**ブラボーがBAN送信不能**だった。原因: `buildAndStartDraft` で BANステップを `if(bc>0)` で積み、代表者解決も `bc>0` 条件だったため bc=0 で両方とも発火しなかった。修正: effective なジャンルBAN（`genreEff`）と総数 `banTotalEff=bc+genreTotal` を1回算出し、**seq は `banTotalEff>0` で BANステップを積む**／**代表者解決トリガに `genreTotal>0` を追加**／state の `banGenres` も `genreEff` を再利用（一貫化）。検証: 単体14件パス（`scratchpad/genreban-phase.test.mjs` 相当）＋**ローカル実機（ソロ）で bc0+genre2/2/2・bc6+genre2/2/2 の BAN→送信→確定→PICK 到達、bc0+genre0 は従来どおりBANなしを確認**。

### ✅ Phase 2 — お題カード / 縛りルーレット（§3）（完了）
- 決定（2026-06-25 オーナー確認）: **両チーム共通1枚** / **非強制（○×表示のみ）** / **縛りルーレット演出を同梱** / **ON-OFFトグル（既定OFF）**。
- 完全クライアント完結（DB無風）。`state.challenge={id,label,desc}` を**追加のみ**で同期（後方互換）。`normalizeState` に既定 `challenge:null`。
- [x] `CHALLENGES`（8種：全員ちがう武器種/全員ちがうスペシャル/サブ被り禁止/全員サブがボム系/チャージャー入れる/ローラー入れる/シューター禁止/全員おなじ武器種）＋`BOMB_SUBS`、`evaluate(picks)`／`evaluateChallenge(S,team)`／`pickRandomChallenge`／`challengeDefById`（`serializeBan` 直後）。
- [x] 設定UIトグル：マルチ `#challenge-enabled`（`onSettingChange` で lobby 同期）／ソロ `#solo-challenge-enabled`。`getLobbySettings`/`startSoloDraft`/`applyLobbySettingsToForm`/`buildAndStartDraft` に `challengeEnabled` を配線。
- [x] 開始時抽選 → `state.challenge`。ルーレット演出 `maybePlayChallengeRoulette()`（`showDraftUI` 末尾・ホスト/参加者共通入口）、ガード `_challengeRouletteDone`（`resetTransientDraftState` でリセット）。オーバーレイ `#challenge-overlay`、タップで `dismissChallengeRoulette()`。
- [x] 結果画面 `#r-challenge`（`showResult`）＋結果画像のお題バンド（`downloadResultImage` の `chBand`）。各チーム ○/× は `evaluateChallenge` で算出（enemy モードは `picks[team]`＝使うロードアウトで判定）。
- [x] **ドラフト画面（BAN/PICK 中）の常時お題バナー** `#d-challenge`（CSS `.d-challenge` `index.html:331-341`／`renderChallengeBanner()` `:2104-2123`／`renderDraft` 末尾から毎描画呼び出し `:2938`）。お題ラベル＋説明＋各チーム進捗（`選択中… n/ts` → 揃ったら `○達成/×未達成`）をピック進行に合わせライブ更新。非強制は維持（表示のみ）。
- [x] 検証：scriptブロック `node --check` OK／判定ロジック単体 18件パス（`scratchpad/challenge.test.mjs`）／smoke `S14` 追記。
- **未決（次回確認候補）**: 難易度バランス（等確率抽選）。ハンデ（§3「弱い側にBAN+1」等）は未着手。チーム別お題は今回スコープ外（共通1枚で確定）。
- **2026-06-26 拡張（オーナー指示「角度を変えて+20以上」）**: お題を **8種→32種** に拡充（追加24：武器種を入れる/禁止系、武器種2種まで・3種以上・シューター1人まで、全員おなじサブ/スペシャル、ボム系サブ禁止/入れる、スプラッシュボム・シールド・ウルトラショット・グレートバリアを入れる 等）。**重要バグ修正**: picks には `cat` のみで `sub/special` が無く、既存の sub/special 系お題（all_diff_special/no_dup_sub/all_bomb_sub）が実質常に×になっていた → 判定前に `enrichPickForChallenge`（`weaponByKey` で WEAPONS から sub/special 補完）を `evaluateChallenge` に追加して修正。検証: 実データ(weapons.json)で全32種を評価する単体26件パス（`scratchpad/challenges.test.mjs` 相当）。

#### お題に「強制力」を持たせる場合のコスト分析（2026-06-25・着手判断用メモ）
> 「ピック中にリアルタイムで選べる武器が減る」強制ルール化を将来検討する場合の見積り。結論：◎ではなく **△（高）＝ほぼ1フェーズ規模**。現行は意図的に非強制（○×表示のみ）で確定済み。
- **コスト本体**：`evaluate()` は*完成形*を判定するが、強制力は*1手ごとに「今これを選んでも最後まで達成可能か」*という別物の増分判定が要る（新レイヤ新設）。
- **お題ごとの難易度**：
  - ◎ 静的フィルタ＝シューター禁止／全員サブがボム系（除外フィルタと同型）。
  - ◎〜○ 局所制約＝全員ちがう武器種／〜スペシャル／サブ被り禁止／全員おなじ武器種（既ピックでグリッドを毎ターン絞る）。
  - △ 存在制約（締切付き）＝チャージャー/ローラーを入れる（「残スロット==未達必須数」で強制する先読み予約が必要）。
- **横断的に効く難所**：① タイマー自動補完(ランダム)も合法集合からのみ選ぶよう改修必須／② 相手ピック(enemy)はターゲット反転（αのグリッドをβの蓄積で絞る）で捻れる／③ 同時ピック(被りOK)は「チーム間は被りOK・チーム内は強制」の両立。
- **“ほぼ不可能”なお題はあるか**：述語自体が原理的に不能なお題は現8種には無い。ただし**BAN/人数との組合せで容易に達成不能（デッドロック）化**する（例: チャージャー全BAN下で「チャージャーを入れる」、プール枯渇で「全員サブがボム系」）。→ 強制エンジンには**開始時(BAN確定後)の実現可能性プリチェック＋不能なら自動スキップ/緩和**と、**毎ターン最低1合法手の保証**が必須。これを全モード×BANで正しく作り切るのが最大リスク。
- **推奨スコープ分割**：v1=「個人/代表者ピック限定・局所/静的制約のみ・開始時に実現不能なら自動スキップ」で○（中）。enemy/同時/存在制約は別フェーズに切る。

### Phase 3 — ガチャ/運命ピック → ドラフト後トレード（§2）
- ガチャ＝ランダム配布＋リロール（既存 `pickRandom` 流用）。トレード＝ピック後に交換提案→相手承認（`pending_*` 同期パターンの延長）。

#### ✅ Phase 3a — ガチャ/運命ピック（完了）
- 仕様: BAN後に**各チームへ人数分(ts)の武器をランダム一括配布**。チーム内は重複なし／チーム間ミラー許可。**リロール回数**（既定2・チームごと）まで引き直し可。両チーム「確定」で即リザルト。**非強制**（演出のみ、強制力なし）。
- ピックモード `'gacha'` を追加（マルチ／ソロ両方）。`seq` は BAN のみ積み、ガチャは**BAN後の専用フェーズ**（`gachaPhase = done && pickMode==='gacha' && !gachaAllConfirmed`）。タイマーは `!done` 条件で自動的に無効。
- コードの居場所（行番号は変動・周辺を読む）:
  - ロジック: `drawGachaHand`/`ensureGachaInit`(ソロ)/`finalizeGacha`/`gachaAllConfirmed`/`gachaCanOperate`/`window.gachaReroll`/`window.gachaConfirm`。
  - マルチ同期: `rooms/{room}/gacha`(alpha/bravo={hand,used,confirmed}) を真実の源に `subscribeGacha`/`maybeHostGachaInit`(ホストが初期配布)/`maybeHostGachaFinalize`(両確定で picks反映→`pushState`)。多重発火ガード `_gachaInitInProgress`/`_gachaFinalized`(`resetTransientDraftState` でリセット)。退出系(`backToLobby`/`leaveLobby`/`goHome`)で `fbGachaUnsub` 解除＋gachaノード削除。
  - 代表者: ガチャは BANモード/BAN数に関わらず代表者を解決（`buildAndStartDraft` の `representativeAlpha/Bravo` 算出条件に `pMode==='gacha'` を追加）。操作は代表者のみ（`gachaCanOperate`）。
  - UI: パネル `#gacha-panel`（`renderGachaPanel`）。設定 `#gacha-row`/`#gacha-rerolls`（マルチ）・`#solo-gacha-row`/`#solo-gacha-rerolls`（ソロ）。`gachaRerolls` を `getLobbySettings`/`startDraft`/`buildAndStartDraft`/`normalizeState`/`applyLobbySettingsToForm` に配線。
  - 使い方ガイド更新済み（ピックモード4種・リロール回数・参加者の操作担当・流れ）。
- 検証: `node --check` OK。

#### ✅ Phase 3b — ドラフト後トレード（完了）
- 決定（2026-06-26 オーナー確認）: **トグルで既定OFF** / 操作は**代表者のみ** / 成立**回数は無制限**。仕様は draft-ideas §2「この1枚を相手の1枚と交換しませんか？→相手承認で成立」。
- 仕様: 結果画面で **自チーム武器1枚 ⇄ 相手チーム武器1枚** の交換を提案。マルチは**受け手チームの代表者が承認/拒否**、ソロは即時入替。武器の中身だけ入れ替え、**所有者(memberId)は各スロットに残す**（個人/相手ピックの担当者は変わらない）。
- 同期: 真実の源 `rooms/{room}/pending_trade`（`{from,fromMember,giveIdx,give,wantIdx,want,status,ts}`）。承認後の `picks` 反映は**単一ライターのホスト**が `hostApplyTrade`→`pushState`。bravo代表が承認したら `status='accepted'` を立て、ホストの `subscribeTrade` が検知して適用。整合性チェック（提案時 key と現 picks の一致）＋ `_tradeApplying` ガード。
- リザルト常駐対策: `subscribeRoom` で「**リザルト表示中 かつ done の state 更新**」は `showDraftUI` に戻さず `showResult` のみ再描画（トレード成立を全員へ反映）。
- コードの居場所（行番号変動・周辺を読む）: ロジック `applyTradeSwap`/`isTradeOperator`/`myTradeTeam`/`tradeTeams`/`hostApplyTrade`、同期 `subscribeTrade`、UI `renderTradeArea`/`renderTradePicker`/`renderTradePending`、操作 `window.submitTrade`/`respondTrade`/`cancelTrade`/`toggleTradePanel`/`selectTradeChip`。設定 `#trade-enabled`/`#solo-trade-enabled`→`getLobbySettings`/`startSoloDraft`/`buildAndStartDraft`/`normalizeState`/`applyLobbySettingsToForm`。代表者解決条件に `tradeEnabled` を追加。退出/再ドラフトで `fbTradeUnsub` 解除＋`pending_trade` 削除（再ドラフトの gacha ノード削除漏れも同時修正）。
- 検証: `node --check` OK／`applyTradeSwap` 単体7件パス（`scratchpad/trade.test.mjs` 相当）／ローカル実機でソロ・トレードE2E（.52⇄.96 入替）確認／使い方ガイド更新済み／smoke `S16` 追記。
- **未決/次**: マルチ2クライアントE2Eは試験環境（GitHub Pages）で要スモーク。Phase 3 はこれで完了 → 次は **Phase 4（シリーズ/連戦）**。

### Phase 4 — シリーズ/連戦（§4）★目玉・最後（最大リスク）
- BO3/BO5 フレームを先に → 武器ロックアウト → 勝者ペナルティ/敗者特権 → **負けチームがルール設定** → 戦績ボード。
- 1ルーム複数試合・試合間状態保持で**スキーマと状態ライフサイクルに最も踏み込む**。Phase 1〜3 で設定項目が出揃った後にやると「負けチームのルール設定」が選択肢豊富になる。

#### ✅ Phase 4a — BO3/BO5 連戦フレーム（完了）
- 決定（2026-06-26 オーナー確認）: **4aを先に実装してpush** → 4b/4c/4d は段階的に。勝敗は**ホストが結果画面で入力**（アプリは試合結果を知らない）。長さは **BO3（先取2）/ BO5（先取3）から選択**。
- 仕様: 各試合はフルドラフト→結果。結果画面でホスト（ソロは操作者）が勝者を選ぶ→**ステージ/ルールを自動ランダム変更**して次戦のドラフトを再構築。先取数到達でシリーズ終了＝勝者と各試合履歴（勝者/ルール/ステージ）を表示。各試合の編成・BANは履歴にスナップショット保存（4d 戦績ボード用の土台）。
- 状態: `state.series = {mode,target,game,scoreA,scoreB,history[],done,config}`（**追加のみ**・`normalizeState` 既定 null）。`config` に次戦再構築用の設定スナップショット。state に `pickOrderAlpha/Bravo` も保存（次戦の seq 再構築＋結果ソートが正しく効くように）。
- 同期: `state.series` を `pushState` で同期。次戦開始＝ホストが `buildAndStartDraft`（series 引き継ぎ）→push→全員が新ゲームへ。シリーズ終了は done を push し全員のリザルト再描画。`subscribeRoom` の「リザルト中の done 更新は showResult のみ」(Phase3b) で終了表示、新ゲーム(idx0)は通常の draft 入場。
- 重要修正: `buildAndStartDraft` の一時リセットを `resetTransientDraftState()` 呼び出しに統一（連戦の次戦で**ガチャ `_gachaFinalized`／トレード／お題ルーレットのフラグも確実にクリア**）。`subscribeRoom` の draft 入場時も同関数で全リセット。
- コードの居場所: `recordSeriesWinnerAndAdvance`／`renderSeriesArea`／`renderSeriesHistory`／`seriesIsOperator`／`window.seriesWinner`。設定 `#series-enabled`/`#series-mode`（マルチ）・`#solo-series-enabled`/`#solo-series-mode`（ソロ）→`onSeriesToggle`/`onSoloSeriesToggle`。`buildAndStartDraft` に `seriesEnabled/seriesMode/series` を配線。結果UI `#series-area`（trade-area の下）。
- 検証: `node --check` OK／スコア・終了判定 単体13件パス／**ローカル実機でソロ BO3 をE2E**（2-0 で第1→第2試合へ自動進行・ステージ自動変更・履歴・終了表示を確認）／使い方ガイド更新済み／smoke `S17` 追記。
- **未決/次**: マルチ2クライアントE2Eは本番要スモーク。次は 4b（武器ロックアウト）。

#### ✅ Phase 4b — 武器ロックアウト（完了）
- 仕様（draft-ideas §4「プール枯渇制」）: 連戦のオプション（トグル既定OFF・連戦ON時のみ表示）。**一度ピックされた武器は同シリーズの次戦以降ずっと使用不可**。両チーム共有でプールが枯れる。対象は**ピックのみ**（BANは各試合リセット）。
- 状態: `state.series.lockout`(bool) と `state.series.lockedKeys`[]（過去試合のピック key 累積・重複排除）を追加のみ。`normalizeState` で既定 false/[]。`buildAndStartDraft` の series 初期化で `lockout/lockedKeys` 設定。`recordSeriesWinnerAndAdvance` で各試合のピック key を `lockedKeys` へ累積→次戦 series に引き継ぎ。
- プール反映: **単一チョークポイント `getAvailableWeapons`** に lockedKeys 除外を追加（グリッド・ガチャ `drawGachaHand`・タイマー自動補完に自動波及）。グリッド表示は `renderGrid` でロック武器を `is-locked`（🔒バッジ・グレー・disabled）化、`pickWeapon` 先頭に防御ガード。
- UI: ドラフト中バナー `#d-lockout`（`renderLockoutBanner`・残ロック数）／結果 series-area にロック数ノート。設定 `#series-lockout`/`#solo-series-lockout`（連戦トグルと連動表示）。
- 検証: `node --check` OK／累積＋除外ロジック 単体7件パス／**ローカル実機でソロ BO3 ロックアウトE2E**（第1試合のピック2種が第2試合で🔒disabled＋バナー「2種」を確認）／使い方ガイド更新済み／smoke `S17` にロックアウト項目追記。
- **未決/次**: プール枯渇でピック不能になる極端ケース（BO5×大量フィルタ）は未ガード（実用上は十分広い）。次は 4c。

#### ✅ Phase 4c — 連戦のガチルール進行＋負けチームがルール設定（完了）
- 決定（2026-06-26 オーナー確認）: **BO3=ガチルール毎回ランダム／BO5=1〜4戦目を固定順(エリア→ヤグラ→ホコ→アサリ)→5戦目ランダム**。**負けチームがルール設定＝トグル方式**（ONで2戦目以降は敗者が次戦ガチルールを選ぶ）。敗者が決めるのは**ガチルールのみ**（ステージは従来どおり毎戦ランダム）。敗者先攻/勝者BAN-1 は次（4c-2）に分離。
- ルール進行: `seriesRuleForGame(sr)` で決定（負けチーム指定 nextRule＞BO5固定順＞ランダム）。`buildAndStartDraft` でルール計算前に series を解決し `rmEff=seriesRuleForGame(seriesObj)` を使用（毎戦の rule を上書き、stage は毎戦ランダム）。`RULES` がそのまま固定順（エリア/ヤグラ/ホコ/アサリ）。
- 負けチーム設定フロー: 勝者入力後、`loserSetsRules` なら `awaitingRule=true`/`ruleChooser=敗者` を立てて push（進行を止める）。結果の series-area に敗者代表（ソロは操作者）向けのガチルール4ボタン。選択で `chooseSeriesRule`→ホスト/ソロは `applyChosenRuleAndAdvance`→`advanceSeries`。マルチで敗者=bravo のときは `rooms/{room}/series_rule` に書き込み→**ホストの `subscribeSeriesRule` が適用**（単一ライター維持）。代表者解決条件に `seriesEnabled` を追加。
- 状態: `state.series` に `loserSetsRules/awaitingRule/ruleChooser/nextRule` を追加のみ（`normalizeState` 既定）。`config` に `seriesLoserRules` 保持。退出/再ドラフトで `fbSeriesUnsub` 解除＋`series_rule` 削除。
- UI: 設定トグル `#series-loser-rules`/`#solo-series-loser-rules`（連戦連動表示）。series-area に awaitingRule 分岐（ルール選択ボタン／待機表示）。
- 検証: `node --check` OK／ルール進行ロジック 単体14件パス（BO3ランダム・BO5固定順・loser-set上書き・不正値フォールバック）。**実機E2Eはオーナーが実施予定**。使い方ガイド更新済み／smoke `S17` にルール進行＋負けチーム設定を追記。
- **未決/次**: マルチ2クライアントの負けチーム=bravo 経路（`series_rule` 同期）は本番要スモーク。**4c-2＝敗者先攻/勝者BAN-1 はオーナー判断で見送り（実装しない）**。

#### ✅ Phase 4d — 戦績ボード / シリーズPNG（完了）
- 決定（2026-06-26 オーナー確認）: 4c-2 は見送り、**4d を実装して push**。履歴スナップショット（`series.history[].picks/bans`）は Phase 4a から保存済みなので**新規DB/スキーマ追加なし**（描画のみ）。
- 仕様: シリーズ終了時、結果の「🔁 連戦シリーズ」欄に**戦績ボード**を表示＝各試合ごとに「第N試合 ／ ルール / ステージ ／ 勝者」＋両チームの**ピック編成一覧**（武器名・勝者に🏆）。下部に**「🖼️ シリーズ画像を保存」**＝全試合を1枚にまとめたPNG（ヘッダーに優勝＋最終スコア＋BO3/BO5、各試合ブロックにルール/ステージ/勝者＋両チームのピックアイコン＋武器名）を端末内生成（外部送信なし）。全員（非ホスト含む）に表示。
- コードの居場所: `renderSeriesBoard(sr,S)`（`renderSeriesHistory` 直後・done 分岐で使用）／`window.downloadSeriesImage`（`downloadResultImage` 直後・canvas、`_wmTruncate`/`_wmRoundRect` 流用）。結果UIのボタン `#btn-save-series`（series-area done 内）。CSS `.series-board`/`.sb-game`/`.sb-ghead`/`.sb-teams`/`.sb-team`/`.sb-picks`/`.series-save`。in-progress 用の一行履歴 `renderSeriesHistory` はそのまま残す。
- 検証: `node --check` OK／`renderSeriesBoard` 単体11件パス（編成結合・空ピック→なし・勝者🏆・XSSエスケープ・空履歴）。**実機E2E（シリーズPNG含む）はオーナーが実施予定**。使い方ガイド（ホスト向け＋流れ）更新済み／smoke `S17` に Phase 4d 項目追記。
- **未決/次**: Phase 4 はこれで完了（4c-2 は見送り）。次は **Phase 5（UX/統計/演出の改善プール・後回し枠）**。

### Phase 5 — UX/統計/演出の改善プール（後回し枠・余裕が出たら）
- 候補: §6 グリッド検索・フィルタ（UX）／§5 BAN・ピック回数統計（まず `localStorage` でDB無風に）。

#### ✅ Phase 5 — メンバードラフト（キャプテン選抜・マルチ専用）（完了）
- 決定（2026-06-26 オーナー確認）: 武器ドラフト前の**チーム分けをキャプテン選抜方式**に。後回し候補のうち**ターンタイマー自動ピックのみ採用**（取り消し/やり直し・キャプテン離脱復旧・ソロ対応・演出は不採用）。**人数不足は開始不可・各チーム代表者1名ずつ選出時のみ開始可能**。
- 位置づけ: **ロビーの「3つ目のチーム割当方式」**。出力は既存と同じ `lobby/members/{id}/team`。**武器ドラフトの `state` スキーマ／状態機械には不可侵**（Phase 4 より低リスク）。同期は `lobby/memberDraft` を**追加ノードのみ**（後方互換）。
- 仕様: トグル `#member-draft-enabled`。チーム割当で各チーム**キャプテン1名ずつ**＋残りは未割当（プール）。開始ゲート＝`alphaCount===1 && bravoCount===1 && total>=2*ts`（**ts>=2 限定**・1v1不可）。開始後は2キャプテンが**交互にプールから指名**（先攻チーム先攻・埋まったチームはスキップ＝`nextMdTurn`）。両チーム ts 到達で `done`。余剰はサブ（未割当）。
- 同期/単一ライター: キャプテンは `lobby/memberDraft/pick` に意図を書く → **ホストが `hostApplyMemberDraft` で `members[].team` 反映＋手番送り**（series_rule/trade と同型・`_mdApplying` ガード）。専用画面 `#s-member-draft` をホスト/参加者共通で表示（`handleMemberDraftPhase` が `subscribeLobby` から画面遷移を制御・`_mdPhaseActive`）。
- タイマー自動ピック: 制限時間ON（既存 `time-limit-*` 設定を流用）時、ターンに `deadline`。ホストの `startMdTimer`/`stopMdTimer` が時間切れでプールからランダム自動指名（多重発火防止に発火後 stop）。残り秒表示は全クライアントの `startMdCountdown`（描画のみ）。
- コードの居場所: 設定 `getLobbySettings`/`applyLobbySettingsToForm` に `memberDraftEnabled`。`updateStartButton`（md分岐＝ラベル/ゲート）／`startDraft`（md未完了なら `startMemberDraft`、完了なら node 削除して武器ドラフト）。`renderTeamAssign`（キャプテン選抜UI切替）。`window.onMemberDraftToggle`/`mdPick`/`abortMemberDraft`、`startMemberDraft`/`nextMdTurn`/`hostApplyMemberDraft`/`handleMemberDraftPhase`/`renderMemberDraftScreen`/`startMd(Timer|Countdown)`。退出/ロビー戻り(`backToLobby`/`leaveLobby`/`goHome`)で node＋タイマー片付け。UI: 画面 `#s-member-draft`、CSS `.md-*`。`showScreen` に `member-draft` 登録。
- 検証: `node --check` OK／手番進行＋開始ゲート＋完了判定の単体15件パス（`scratchpad/memberdraft.test.mjs` 相当）／**ローカル実機でロード健全性＋開始ゲート（4v4人数不足・1v1ガード・リセット）をブラウザ確認**。**2クライアントの選抜E2E（指名・タイマー自動指名・非ホストキャプテン経路）は本番要スモーク**。使い方ガイド（ホスト/流れ）・README・smoke `S19` 更新。
- **未決/次**: 途中参加/キャプテン離脱の整合は v1 未対応（実用上はロビー再構成で回避）。残りは §6 検索・フィルタ／§5 統計。
- **2026-06-27 改修#1（オーナー指示「BANフェーズに直結」）**: 選抜完了後に**ロビーへ戻さず武器ドラフトへ自動直結**。**指名順をそのままピック順に採用**（各チーム、キャプテン先頭→指名順）。実装: `memberDraft.orderAlpha/orderBravo`（開始時にキャプテンで初期化、`hostApplyMemberDraft` の指名適用時に追記）。`handleMemberDraftPhase` の完了遷移でホストが `lobbyPickOrderAlpha/Bravo=order` をセットして `startDraft()` 直結（`_mdAutoStarted` ガード）。検証: 指名順→ピック順の単体7件パス（`scratchpad/md-order.test.mjs` 相当）。2クライアントE2Eは本番要スモーク。
- **2026-06-27 改修#2（オーナー指示・新タイミング追加）**: メンバードラフトに**タイミング設定**（`memberDraftTiming`='before'|'after'、設定 `#member-draft-timing`）。**after＝「全員が武器ピック→チーム分け」**。決定（4問確認）: BANなし／武器ピックは**ランダム順・ミラー禁止（全体で重複なし）**／キャプテンも武器を選ぶ／ピック後にキャプテンが残りを交互指名。
  - 新フェーズ `lobby/weaponPick = {active,done,order[],idx,picks{id:weapon},deadline?}`（**追加ノードのみ**・単一ライターはホスト）。`startWeaponPick`（全員をシャッフルして order 化）／`window.wpPick`（手番者が意図書き込み）／`hostApplyWeaponPick`（turn一致＋未取得を検証して適用・idx送り・完了判定）／`startWpTimer`（時間切れでランダム自動選択）／`startWpCountdown`（表示）／`handleWeaponPickPhase`（画面占有・完了で `startMemberDraft` へ）／`renderWeaponPickScreen`（手番・選択済み一覧・カテゴリ別グリッド）。専用画面 `#s-weapon-pick`、CSS `.wp-*`。`subscribeLobby` で `handleWeaponPickPhase`→`handleMemberDraftPhase` の順。
  - 完了処理 `finishAfterPickMode`: 各プレイヤーの選択武器を**指名順(orderAlpha/Bravo)に並べて memberId 付き picks** にし、`seq:[]`・`pickMode:'individual'`・BANなしの**完了 state** を構築→`pushState`＋`showResult`（`normalizeState` が `seq` を [] 既定にするため空 seq も同期安全）。`weaponPick`/`memberDraft` ノード削除。
  - 検証: `node --check` OK／武器ピック適用＋結果グルーピングの単体14件パス（`scratchpad/weaponpick.test.mjs` 相当）／**ローカル実機でロード健全性・画面登録・タイミングUI・開始ボタンラベル（武器ピック開始/メンバードラフト開始）を確認**。2クライアントE2E（手番同期・非ホスト選択→ホスト適用・自動選択・結果同期）は本番要スモーク。
- **2026-06-27 変更（オーナー指示）**: 確定SE（ピック等の効果音）を**既定ON→既定OFF**に（`sd_sfx` は 'on' 明示時のみ有効）。

#### ✅ Phase 5 §7a — 確定演出 / SE / 武器読み上げTTS（完了）
- 決定（2026-06-26 オーナー確認）: §7 のうち **A=確定演出＋SE** と **C=武器読み上げTTS** を採用。B(カウントダウン緊張演出)/D(リザルト祝福)・煽りスタンプ/罰ゲーム/神の手は見送り。全て **DB無風・外部依存ゼロ**（音は Web Audio 自前合成＝音声ファイル同梱なし、読み上げは Web Speech API）。
- 仕様: ドラフト画面右上に `🔊`(確定音・**既定OFF**＝2026-06-27オーナー指示で既定ON→OFFに変更)/`🗣️`(読み上げ・既定OFF) トグル（localStorage `sd_sfx`/`sd_tts` で端末保持）。PICK/BAN/同時ピック確定の**ユーザー操作タップ時**に SE＋（ON時）武器名読み上げ。スロットには新規確定ぶんだけ**ポップ入場アニメ**（描画差分 `_fxSeen` で1回のみ・タイマー再描画で再生しない・リモート視聴側にも出る）。
- 音声は**確定タップ＝gesture 直後にのみ再生**（自動再生制限に準拠）。読み上げ音声が無い端末でも無音で安全。
- コードの居場所: 設定/状態 `sfxEnabled`/`ttsEnabled`/`_fxSeen`/`_audioCtx`（global let）。エンジン `_audio()`/`_tone()`/`sfx{pick,ban,confirm}`/`speakWeapon()`/`window.toggleSfx`/`window.toggleTts`/`renderFxToggles()`（`resetTransientDraftState` 直後）。フック: `pickWeapon` の各確定分岐（通常ピック push 後／代表BAN push 後／同時ピック lock 後／個人BAN ローカル確定後）。アニメ: `renderSlots`（`is-new` 付与＋seen更新）。UI: `.dh` 内 `#fx-sfx`/`#fx-tts`、CSS `.fx-toggles`/`.fx-btn`/`.ws.is-new`/`@keyframes slotPop`。`showDraftUI` で `renderFxToggles()` 呼び出し。`resetTransientDraftState` で `_fxSeen={}`。
- 検証: `node --check` OK／入場アニメ差分ロジック 単体12件パス（新規1回・再描画で非再生・BAN一括・再入場の既存非アニメ・次戦リセット）。**音/読み上げ/アニメの実機確認はオーナー実施予定**。使い方ガイド（流れタブ）更新済み／smoke `S18` 追記。
- **未決/次**: 残りは §6 グリッド検索・フィルタ／§5 統計（いずれも未着手・任意）。

### 🐞 2026-07-28 実機バグ修正（オーナー報告・8人/個人ピック）

#### ① 代表者の選ばれ方が壊れていた（1チームに2人・もう1チームに0人）
- **原因**: `buildAndStartDraft` の代表者解決が「**α代表＝ホスト（`myMemberId`）／β代表＝bravoの非ホスト最古参**」という *ホスト＝アルファ前提* の実装だった。ホストがブラボー所属だと α代表にブラボー所属のホストが入り、**ブラボーに代表者2人・アルファに0人**になる。さらに代表者BANの送信経路（`confirmBans` の `pending_alpha_bans`/`pending_bravo_bans` 振り分け、`renderBanPanel` の自チーム判定、`renderGrid`/`pickWeapon` の `it`、タイマー自動補完）も同じ前提で書かれており、アルファ側が**BANを送信できない**状態だった。
- **修正（仕様変更＝オーナー指示）**: **代表者＝各チームの「1ピック目」**（`pickOrderAlpha/Bravo` の先頭にいるそのチームのメンバー／ピック順が無いモードは `joinedAt` 最古）。純粋関数 `resolveRepresentative(team, members, order)` に切り出し、`buildAndStartDraft` で **両チームとも同じ規則**で解決。
  - 参照側は `repIdOf(S,team)`（未設定の古い state はその場で復元＝後方互換）／`repNameOf(S,team)`／`myTeamOf(S)`（**所属は `S.members` が真実**。ホスト判定は members に自分がいない場合のみのフォールバック）に統一。
  - ホスト＝アルファ前提を除去した箇所: `isRepBanRepresentative`／`gachaCanOperate`／`isTradeOperator`／`isSeriesChooserOperator`／`mySimPickTeam` フォールバック／`renderBanPanel`（自チーム判定・hint・送信ボタン）／`confirmBans`（`pending_${myTeam}_bans` へ送信）／`renderGrid`（`repIt`/`it`/チームピックの clickable）／`pickWeapon` の BAN 分岐／`handleTimeoutSelf`（自チーム分を送信）／`handleTimeout`（**両チームとも Firebase を確認して未送信のみ補完**）。
- **UI**: BANパネルに **`#ban-reps`＝両チームの代表者名**を常時表示（自分が担当なら「あなた」バッジ）。BAN中のプロンプトも「あなたが代表者」/「◯◯ が選択中です」に。CSS `.ban-reps`/`.rep-chip`/`.rep-you`。

#### ② 連戦「負けチームがルール設定」が機能せず担当者も不明だった
- **原因A**: ①の代表者バグで敗者チームの代表者が誤っていた（担当者が存在しない／他チームにいた）。
- **原因B**: ホストの `subscribeSeriesRule` が `sr.ruleChooser==='bravo'` のシグナルしか受け付けず、**敗者がアルファでその代表者が非ホストだと永久に進まなかった**（→ `awaitingRule` なら両チーム受理に変更）。
- **原因C**: 表示が**チーム名だけ**で「誰が選ぶのか」が一切分からなかった。
- **修正**: 結果画面の series-area に **🎯 担当者バナー**（敗者チーム名＋代表者名＋自分なら「あなた」バッジ）を追加。勝敗入力の**前**にも「次のルールは負けたチームの代表者が選びます — α: ◯◯ ／ β: ◯◯」を表示。さらに**担当者が操作できない場合のホスト代理決定**（ホストにもルール4ボタン＋注記）を追加して進行が詰まらないようにした。CSS `.series-who`/`.who-name`/`.series-proxy`。
- **検証**: `node --check` OK／**単体71件パス**（新規 `tests/representative.test.js` 11件＝1ピック目優先・ホストがブラボーでも各チーム1人・フォールバック・決定性、`tests/operator-role.test.js` 11件＝BAN/ガチャ/トレード/敗者ルール選択の操作可否をホスト＝ブラボー構成で検証。テストharnessに `isMulti/isHost/myMemberId` の注入を追加）。**ローカル実機（ソロ）で BO3＋負けチームルール設定を E2E**（第1試合→勝者入力→ルール選択UI→ガチホコ選択→第2試合がガチホコで開始まで確認）。
- **本番要スモーク（2クライアント以上・オーナー実施）**: (a) **ホストをブラボーに入れて**代表者BAN → 両チームが送信でき、代表者名が正しく1人ずつ出るか。(b) 敗者=アルファ かつ その代表者が非ホストのときのルール選択が通るか。(c) ホスト代理決定ボタン。
- 使い方ガイド更新済み（ホスト向けに「代表者とは」カード追加／参加者向け・連戦の項・流れタブ）。

#### ③ 選択UIの分かりにくさ（オーナー選択＝A/D＋タイルサイズ切替）
- 提案6案から **A=確定バー / D=選べない理由の明示＋「選べる武器だけ」トグル / タイルサイズ切替** を採用（B=手番の強調・C=名前検索・リスト表示は今回見送り）。
- **A 確定バー**: 仮選択すると画面下に固定バー（武器画像＋文脈ラベル＋［✓ これで確定］［✕ やめる］）。**タイル2タップの従来操作は維持**（追加のみ）。個人BANのローカル確定中は［📨 BANを送信］［✕ 選び直す］に変化。`renderConfirmBar()`／`window.confirmPendingSelect`／`window.cancelPendingSelect`／`confirmBarLead()`。呼び出し口は `renderGrid` 冒頭・`renderBanPanel` 末尾・`renderIndividualBanPanel` 末尾・`showScreen`（画面遷移で必ず非表示）。UI `#confirm-bar`、CSS `.confirm-bar`/`.cb-*`/`body.has-confirm-bar #s-draft`。
- **D 理由の明示**: `.wst` の小バッジ → タイル下部の帯 `.wrs`（`BAN済み`/`取得済み`/`🔒 連戦ロック`/`味方がBAN`）。`#only-available` トグルで使用不可を非表示（全滅時は `#wg-empty` に案内）。
- **タイルサイズ**: `#wt-size` の [大][中][小] → `#wg` に `sz-l|sz-m|sz-s`。大は `.wn` の省略を解除して全名称表示。
- 保存は localStorage `sd_tilesize`/`sd_onlyavail`（**DB無風・端末ごと**）。既定は 中＋OFF＝従来と同じ見た目。
- コードの居場所: `tileSize`/`onlyAvailable`（global let・`renderGrid` 直前）／`window.setTileSize`/`window.toggleOnlyAvailable`/`renderGridTools()`。
- 検証: `node --check` OK／単体71件パス（既存の非回帰）／**ローカル実機（ソロ2v2）で E2E**＝仮選択でバー表示→✓確定→スロット反映、✕やめるで解除、BAN済み/取得済みラベル、「選べる武器だけ」で165→161件、[大]で武器名の省略が消えること、localStorage 保存を確認。
- 使い方ガイド（流れタブ）・smoke `S20`〜`S22` 追記。
- **見送り（次に効きそうな候補）**: B=手番の強調（自分の番バナー／他人の番はグリッドを薄く）、C=武器名の検索ボックス（ROADMAP §6）、リスト表示切替。

### 🤖 2026-11 Codex 期間の変更（Claude 不在時・2026-11-20 に整理して main 統合）
Codex で 11/2〜11/19 に開発。ROADMAP は更新されていなかったため、コミットから要点をまとめる。詳細仕様は README・使い方ガイドが正。
- `98f33b7` / `1d5d6e8`（11/2）: ドラフト画面とナビゲーションの改善、武器グリッドのリファクタ（`tests/weapon-grid.test.js`）。
- `a760114`（11/15）: ステージ画像を sendou.ink 由来の `images/sendou-stages/*.avif` に差し替え（旧 `images/stages/*.png` は削除）、部屋作成プリセット、`vercel.json` 追加、画像出典の調査 `docs/image-rights-review.md`。
- `070b173`（11/15）: **ステージ方式**（通常／おまかせロスト／カウンターピック／ステージ BAN・PICK）と **BO7・BO9**。
- `8ba5776`（11/15）: 使い方ガイドを折りたたみ（`details`）で整理。
- `d65f431`（11/15）: **マイプリセット**（localStorage・最大50件・JSON 書き出し/読み込み）と**端末内の個人統計**。
- `60718c3`（11/15）: ドラフト開始前の条件チェックを強化（`tests/draft-start-validation.test.js`）。
- `baae201` → `c9e9721`（11/18）: OBS ブラウザソース用オーバーレイを追加 → 同日に取り消し（未採用）。
- `a3e17da` / `73028a4`（11/19・`codex/pages-preview` で試験後に統合）: **BAN 確定の簡略化**＝「BANを送信」ボタン廃止。個人BANは2タップで確定＝送信、代表者BANは必要数が揃うと自動送信、ソロは両チーム揃うと自動で次へ。送信失敗時は仮選択に戻す。代表者の送信済みBANを表示し続ける。参加者ロビーに自チーム表示、結果画像の生成状況表示、「標準武器のみ」の説明を具体化。
- `b68e5db`（11/20）: `.gitattributes`（LF 統一）と `.gitignore` を追加。Codex のコミットが CRLF で全行差分になっていた問題の再発防止。
- **未確認**: 11/19 の BAN 操作変更は、マルチ2クライアント（個人BAN・代表者BAN、ホストがブラボー側の構成を含む）の実機スモークを試験環境で行うこと（smoke `S22`）。

### ✅ 2026-11-20 開始条件の修正・BANのみモード・タグ振り分け
- **バグ修正**: 11/15 の開始条件共通化で全ピックモードに「各チーム ts 人ちょうど」を課していた → 人数必須は個人ピック・相手ピックのみ、代表者ピック・ガチャ・BANのみは各チーム1人以上（ts 以下）に戻した（`draftStartIssues` の `pickModeNeedsFullTeams`）。
- **BANのみモード**（`pickMode:'banonly'`・マルチ/ソロ）: seq は BAN のみで、BAN 完了＝done で結果へ。代表者BAN／個人BAN両対応（個人BAN判定は `usesIndividualBan(pickMode,banMode)` に集約）。BAN 1つ以上必須・全員武器ピック方式とは併用不可。お題・トレード・ロックアウトは `createInitialDraftState` で無効化し設定行も隠す（`pickModeUiFlags`/`applyPickModeUI`）。ドラフト画面は P 枠を出さず、結果画面/画像は PICK 欄なし＋使用可能武器数を表示。
- **タグ振り分け**: `lobby/members/{id}/tag`（t1〜t4）と `lobby/tagDefs`（`{name,mode:'split'|'group'}`）を追加（後方互換）。「🎲 ランダム振り分け」はホスト端末内のプレビュー（`teamSplitPreview`）→確定で `members[].team` を一括更新。純粋関数 `splitTeamsWithTags`（まとめる→分ける→タグ無しの順・各チーム ts まで・あふれはタグ無しから未割り当て・分けきれない場合は警告）。タグはホストにだけ表示。
- 検証: 単体テスト追加（`tests/ban-only.test.js`・`tests/tag-split.test.js`）、Firebase を差し替えたローカルブラウザでソロ/ホスト画面を確認、試験環境（GitHub Pages）で複数端末の BANのみ動作をオーナーが確認。smoke `S23`。
- **次の候補**: メンバードラフトONでチームが揃っているときの開始不可の分かりにくさ（メッセージ改善 or スキップ）、タグ定義のマイプリセット保存、メンバー固定。

### ✅ 2026-11-20 botと試す（1人でマルチの動作確認）
- 「ひとりで試す」→「🤖 botと試す」で `lobby.botTest=true` の部屋を作り、`bot_N` の参加者を設定人数ぶん入れる（`makeBotMembers`）。中身は通常のマルチの部屋。
- **bot はホスト端末が代行**（`botTick` を 200ms ごと）。参加者と同じ経路で書き込む: 代表者BAN＝`pending_{team}_bans`、個人BAN＝`pending_bans/{id}_{slot}`、順番PICK＝state 更新、同時PICK＝`pending_{team}_pick`、ガチャ＝`gacha/{team}`（確率で引き直し）、ステージ＝`applyStageDraftAndRender`、キャプテン指名＝`lobby/memberDraft/pick`、全員武器ピック＝`lobby/weaponPick/pick`、敗者ルール＝`applyChosenRuleAndAdvance`、トレード応答＝`hostApplyTrade`/削除。`botAct` で待ち時間（速さ設定）と重複実行防止（6 秒で再試行）。
- **完全オート**（端末ローカル）: 自分の番・同時ピック公開の「次へ」・連戦の勝者入力も自動。
- bot 入りのドラフトは `stateHasBots` で全体統計・端末内統計とも記録しない。
- 検証: Firebase を差し替えたヘッドレスブラウザで、ピックモード×BANモード×ピック順×ガチャ×BANのみ×連戦（敗者ルール・ロックアウト・ステージ BAN/PICK・カウンター）×メンバードラフト（先・後）×制限時間の16通りを完全オートで最後まで実行、完全オートOFFで自分の番を待つこととトレード応答も確認。smoke `S24`。

### ✅ 2026-11-21 レプリカの非表示（既定ON）
- ヒーロー/オクタ/PET/オーダー系のレプリカ14種（key が `_replica` で終わる。元ブキと武器種・サブ・スペシャルが同一）を、既定で BAN/PICK 候補から外す。設定「レプリカを非表示」（`#hide-replica` / `#solo-hide-replica`）をOFFで表示。
- `isReplicaWeapon(w)` と `filterWeaponPool(weapons, stdOnly, excludeFilter, showReplica=false)` に集約。ロビー設定・state・連戦 config・マイプリセットに `showReplica`（**追加のみ**・未定義=false=非表示）を配線。武器データ（weapons.json）は変更なし。
- 検証: 単体テスト（`tests/ban-logic.test.js` に実データ14種の元ブキ対応チェック含む）、smoke `S25`。

### ✅ 2026-11-21 未収録ブキ9種を追加（165→174種）
- 原因: `scripts/1_fetch_weapons.py` が stat.ink の type で絞り込んでおり、`reelgun` が対象外だった（→ シューター扱いで追加済み）。ほかに追加シーズン分が未取得だった。
- 追加: L3リールガン／D／箔、H3リールガン／D／SNAK、スプラスピナーPYTN、ハイドラント圧、PETシューター レプリカ（`_replica`＝既定で非表示、レプリカは14種に）。
- 出典: Leanny/splat3 の `data/mush/1200/WeaponInfoMain.json`（Type=Versus）でサブ・スペシャル・画像名を確認し、`images/weapon_flat` から画像を同梱。stat.ink はこの作業環境から接続できなかったため、**key は stat.ink の命名に合わせた推定**（次に `1_fetch_weapons.py` を実行したら key の一致を確認すること。ずれると武器統計が別集計になる）。

### ✅ 2026-11-21 同時ピックの送信ボタンを廃止
- 同時ピックも BAN・通常ピックと同じく「1タップ目＝仮選択、同じ武器の2タップ目＝確定＝送信」に統一。`pickWeapon` の simpick 2タップ目から `confirmSimPick()` を直接呼ぶ。ソロは両チーム揃った時点で公開オーバーレイ。`#sim-pick-confirm-btn` と CSS を削除。ホストの公開→「次へ」は従来どおり。
- 検証: `tests/sim-pick-confirm.test.js`（マルチ送信・担当外・ソロ公開）、smoke `S3` 追記。

### ✅ 2026-11-22 チーム固定・同名の番号付け・ピック順の短縮名・部屋番号まわり
- **チーム固定**: `lobby/members/{id}/lock`（`alpha`/`bravo`/`spectator`・**追加のみ**）。タグと同じチップ形式（`makeLockChip`/`cycleMemberLock`、`LOCK_IDS`/`nextLockId`）。固定時に空きがあれば即移動。`splitTeamsWithTags` は固定メンバーを先に置き、固定メンバーのタグを「分ける」の均等化・「まとめる」の行き先に数える。
- **同名**: `uniqueMemberName` で新規参加・再参加時の改名に「(2)」…を付与（同時参加の競合までは防がない）。
- **ピック順の短縮名**: `shortMemberLabels`＝先頭2文字、被りは3文字、それでも被れば「2文字＋番号」。サロゲートペア安全（`Array.from`）。
- **部屋番号の非表示**: 既定OFFに変更、端末に記憶（`localStorage` `splatoon-draft-room-hidden`）。
- **Discord 内ブラウザ→Safari**: 参加画面で `?room=` を消していたのが原因。`showScreen('join')` と入力時に `syncJoinUrl()` で URL に残す。参加済みの枠（memberId）はブラウザごとの localStorage なので移った先では新規参加扱い（URL に memberId を載せると共有時になりすませるため、意図的に引き継がない）。
- 検証: `tests/lobby-names-locks.test.js`、smoke `S26`。

### ✅ 2026-11-22 同時ピック自動進行・相手と同じ武器・おまかせロスト再ドラフト・bot停止修正・部屋番号は既定非表示に戻す
- **メンバードラフト/全員武器ピックが止まる不具合**: ホストの反映 `update()` 完了待ち（`_mdApplying`/`_wpApplying`）の間に次の指名が届くとスナップショットを素通りし、`pick` が残ったまま誰も再処理しなかった（bot は速く再現しやすい）。完了時に最新スナップショット（`_mdLastLobby`/`_wpLastLobby`）を再確認。同じ指名（memberId+ts）の二重適用はしない。
- **同時ピック**: 両方揃ったら公開オーバーレイを `SIM_REVEAL_MS`(1.8秒) 表示して自動で `closeSimReveal()`。「すぐ次へ」ボタンは廃止（公開画面には操作ボタンなし）。`closeSimReveal` は pending が空なら何もしない（二重進行防止）。
- **相手と同じ武器もPICK可**: 設定 `allowMirror`（**追加のみ**・既定false）。`pickBlockedKeys(S, actingTeam)`＝ON時は格納先チーム（`pickStoreTeam`）のピックだけ外す。グリッド・時間切れ・bot は手番チームを渡す。チーム不明時は両チーム分（安全側）。
- **おまかせロストの再ドラフト継続**: `lobby/lossUsed`（**追加のみ**）に使用済みを記録し、次のドラフトで `stageDraft.excluded` として除外（連戦の次戦も `prepareNextStageDraft` で除外）。残りが試合数に足りなければリセット。ソロはセッション内の `soloLossUsed`。
- **部屋番号**: 既定を非表示に戻す（端末への記憶は維持）。
- 検証: `tests/mirror-and-loss.test.js`、ソロ実機で相手と同じ武器の選択可否、smoke `S27`。


### ✅ 2026-12-08 Discord連携（spdraBOT・VC移動・結果画像）
- **連携**: トップ「🎧 Discord連携」で8文字の連携コード（10分）を発行 → Discordの `/splat link` で匿名uidとDiscordアカウントを紐付け（`discordLinkCodes`/`discordLinks`、Rulesで本人のみ書込・連携表はBotのみ）。
- **部屋単位のON/OFF**: ロビー「🎧 DISCORD」欄の「この部屋でDiscord連携を使う」（`rooms/{id}/discordConfig/enabled`、**既定OFF**）。ONの部屋でだけ連携済みの人が `discordPresence/{部屋}/{uid}` を書き、Botはそこに載った部屋だけ監視する。
- **VC移動**: state 作成＝チームVCへ、state 削除（再ドラフト・ロビーに戻る）＝合流先VCへ（`autoGather`）。ホストのボタンは `rooms/{id}/discordGather`・`discordTeams` に要求時刻を書く。
- **結果画像**: `renderResultImageBlob(S)` に画像生成を切り出し、保存とDiscord送信で共用。`rooms/{id}/discordResult`（base64 PNG）→ Botが通知チャンネルへ投稿して削除（`resultImage`）。
- Bot本体は `Discord-bot/splatdraft_discord`（Python/discord.py、Oracle VMでDocker常駐、`deploy.ps1` で更新）。`rooms/` は追加のみ。
- 検証: 構文チェック＋既存テスト、Botの単体テスト、Pagesでの実機確認（連携・チームVC移動・再ドラフトで合流）。
---

## 再開メモ（次に開く人へ）
- まず `git log --oneline -8` と本ファイルで現在地を確認。`git status` がクリーンか、`main` が `origin/main` と揃っているか確認（別ツールの worktree やブランチで作業が残っていないかも `git worktree list` / `git branch -a` で見る）。
- ローカル配信: `python -m http.server 8000` → http://localhost:8000/ （`file://` 不可）。Firebaseは本番DBに繋がるのでテスト用ルームIDで。
- 検証の型: `node --check`（構文）→ 純粋ロジックは index.html から関数抽出してnodeで単体テスト → ローカル配信で手動スモーク（`docs/manual-smoke-checklist.md`、ジャンルBANは S13）。
- ジャンルBAN関連コードの居場所（行番号は変動・周辺を読む）:
  - 定数/ヘルパー: `SUBSPE_IMG_MAP` / `CAT_REP_KEY` / `makeGenreBan` / `banIdOf` / `weaponMatchesGenreBan` / `banLimitFor` / `banTotalLimit` / `banRemainingFor` / `enabledBanGrans` / `genreValuesFor` / `autoCompleteBanPending` / `serializeBan` / `banDispName`（`index.html` 1840–2000付近）。
  - グリッド: `renderGrid`（粒度タブ）/ `renderBanGenreTiles`。確定フロー: `pickWeapon` の ban 分岐。集計: `renderBanPanel` / `renderSlots` / `checkBothBansReady`。
  - 設定UI: マルチ `#ban-genre-row`（pick-mode/ban-mode で表示制御 `updateBanGenreRowVisibility`）/ ソロ `#solo-ban-genre-row`。読み書き `readBanGenresFromUI`/`applyBanGenresToUI`/`getLobbySettings`/`buildAndStartDraft`。
- 新機能を足すときの流儀: §0相当の決定→小さく1コミット=1意図→各フェーズで検証→main へ push。仕様が割れたら止めて確認。
