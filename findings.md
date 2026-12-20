# 調査知見

- 2026-12-20: TypeScript 7.1.2とBun 1.5.0へ移行し、ESLint／PrettierをBunネイティブlint／formatへ置換した。公式asset整形はBun formatterを実行する。native lint／format・型検査・455件Bun test・build・監査が成功した。
- userscriptの`@icon`はSVGをbase64化して配布物へ埋め込むため、入力をLFへ正規化してから符号化する。WindowsのCRLF checkoutとLinux CIで同じ`dist`を生成でき、ビルド時の原本照合も同じ正規化を使う。
- 2026-11-10の0.0.34再調査では、直接接続のFirefox＋Tampermonkey 5.5.0で再生でき、自動プロキシ経由で`fragLoadError`を再現した。PACがニコニコ通信をNicoCache_nlへ通し、HLSの実片を`https://nicocachenl.test/media/v1/playback-sessions/{session}/files/{audio|video}/{file}`へ書き換えていた。Domandホストだけの検証とiframe側のニコニコホスト検証の両方で拒否されるため、`nicocache-media.ts`の共通判定でこのHTTPS・標準ポート・メディアファイル経路だけを許可し、iframeではGET／HEADに限定する。管理APIや任意の`.test`ホストは許可しない。
- Google相当の固定ページだけでも、実Tampermonkey・実PAC・実動画を組み合わせると今回の失敗を再現できる。直接接続や配布物の直接注入だけの成功で実利用条件を保証しない。実Googleページはアクセス制限が返る場合があるため、ページ自体の未検証と同originでの中継検証を分ける。
- Firefox 159で拡張機能の確認画面を検証するには、専用ブラウザを[Mozillaのsystem access設定](https://firefox-source-docs.mozilla.org/remote/Security.html#system-access)に従って起動する。Windowsの`Start-Process`では起動するPowerShell内で`MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1`を設定する。Bun側の`process.env`だけでは有効化を確認できなかった。実利用プロファイルの変更は必要ない。

- 2026-11-10の実動画検証で、Domandのプレイリスト・鍵は`delivery.domand.nicovideo.jp`、初期化片と音声・映像は`asset.domand.nicovideo.jp`に分かれることを確認した。外部HLSの検証では生成映像もこの2ホストに分け、Googleからの直接要求を拒否してニコニコiframe経由だけを成功させる。
- FirefoxのStoryboardは2Dコンテキストの取得後に同じCanvasへbitmaprendererを要求すると初期化エラーになる。標準仕様でも両者は併用できないため、既存の2D描画へ統一する。機能を無効化する回避策は使わない。
- ローカルのguardスイートは、AdGuardによるService Workerへの追加通信も未知の要求として拒否する。目的の3要求を確認できても追加要求があれば全体は失敗とし、検出を弱めず外部ソフトのないCIで再確認する。

- Google相当ページからの実測でDomandのプレイリストはHTTP200でもCORS許可ヘッダー不足となった。外部ページのDomand HLSはニコニコiframeを通し、文書・鍵・映像・Range・中止を共通で扱う。HLSの`rangeEnd=0`は範囲なしであり、`bytes=0--1`を作らない。実測のlazy投稿者は`id:number`・`nickname`・`icon.url`で、初期JSON-LDとは区別する。

- 2026-11-10のsm46861324匿名採取では`?responseType=json`がHTTP400・`nvpcClientVersion is missing or does not match.`、通常HTMLはHTTP200だった。公式client-loaderは資産のwatch版と`withAccessRight=1`をJSON要求へ付ける。FWは通常HTMLの`server-response`を正本とし、版番号を固定しない。現行構造と未検証範囲は[watchV4互換対応](docs/watch-v4-compatibility.md)へ記録する。
- 現行watchV4では`tags`、`comment.layers[].components`、`threads[].isPostTarget`、`media.contents.{videos,audios}`を既存モデルの境界で変換する。`media.hls:null`でも`accessRightKey`があれば公式と同じHLS権取得へ接続し、不正な直接HLS値とは区別する。投稿者・シリーズのlazy取得は公式watch-v4資産で確認した読取POSTへ`actionTrackId`と`keyToken`を渡し、発行済みのコメントparams/threadKeyを変更しない。
- Googleからニコニコへ埋め込むフレームはChromeで別プロセスになる。配布物注入テストでは子iframeにも開始時スクリプトを登録し、マネージャのフレーム適用を再現する。FirefoxのBiDiは通信URLへfragmentを含むため、固定応答との照合前にfragmentだけを除く。サイト分離や通信監査は無効化しない。
- 設定画面は3カテゴリと左側のインポート／エクスポートを正とし、旧詳細設定の起動処理は含めない。旧ダブルクリック・全画面解除の保存値と入出力は保持する。アイコンは`src/app/icon.svg`をVite設定から`@icon`へ内蔵し、ビルドで原本一致を確認する。

- 開発依存の `minimatch` は GHSA-g3hv-75wg-m249 の修正版 11.0.1 を override で指定する。ESLint と typescript-eslint の検査に加え、postcss-url の filter が一致・不一致を判定できることを確認する。上流依存が修正版を許容したら固定を見直す。
- ライブラリーのブラウザー検証では再生開始を待つ間に操作バーが自動で隠れる場合がある。プレイヤーへ実ポインターを移動し、表示を確認してから操作する。
- Windows のプロセス親 PID は再利用されるため、専用ブラウザーの停止確認では Chrome の実行ファイル・記録した起動時刻・親子関係を照合する。親より古い子孫や、終了後に同じ PID を得た別プロセスは対象にしない。ポートが開く前の起動失敗も記録した識別情報に一致する場合だけ停止する。
- Workerを `toString()` で埋め込む経路は関数名・構造が実行契約。通常minifyへ置換せず、classic scriptとして解析し、専用browserのoffline suiteで確認する。
- 自動browser testはsuiteごとに専用port/profile/outputを使う。終了前に動画を停止して保留HLSを未捕捉通信と誤認しない。作成したTarget/BrowserContextと非同期監査を必ず回収する。
- 実site検証の許可単位は「対象操作1回+関連通信」。試行IDは送信前に使い切り、失敗後の再試行・書込み・後片付けへ許可を拡張しない。
- 公式playerと本体の再生権要求はURLだけで同一視しない。initiator/Worker/requestIdを照合し、不明な所有元は短時間待ってから拒否する。heartbeat視聴logは再生権から除外する。
- 長押しmenuはpointerup/cancel/blurで反復を止め、既存menu close完了を待って次操作する。touch/pointerは離脱eventでも即非表示にせず、狭画面ではmenu全体をviewport内scrollにする。
- `PlayerState.videoInfo` とdebug側modelは別instanceになり得る。fixture変更時は実製品が参照するstate/dialog双方を揃え、debug値だけの変更を成功扱いしない。
- video取得失敗は正式error transitionへ渡し、`isError` だけ変えてloadingを残さない。旧requestの遅い失敗・応答はgenerationで捨てる。
- 外部pageの起動buttonは検証済みvideo URL pathnameからIDを取り、1 ID 1個、表示中thumbnailを優先する。透明click layerに覆われる場合はcapture段階で実tapを受け、live IDや偽hostへ接続しない。
- nv-commentは資格情報なしの直接XHRを使い、外部pageでもiframe bridgeへ迂回しない。API発行のparams/threadKeyを保ち、取得失敗を別threadKeyで自動retryしない。
- 公式asset由来のtag編集keyはwatch responseから取り、`KEY_EXPIRED` 時だけ1回更新・再送する。実tag/post/mylist書込みは明示許可なしで行わない。
- 設定は現行台帳の項目だけを扱い、削除済みHLS UI・multi-tab・gamepad等を旧保存値から復活させない。再生に必要な内部HLS処理の削除とは区別する。
- DataStorage通知はbatch/generationを分け、配送時の現行値を確認する。遅い通知やlistener内再入で保存値と実再生速度を食い違わせない。
- シリーズAPIは現行 `/v2/series/{id}` をpage付きで全件取得し、途中失敗で既存playlistを置換しない。古いpage応答はgenerationで破棄する。
- README画像生成はofflineが既定。live撮影は専用Chrome/port/profileと使い切りattemptを用い、環境変数設定後にcapture moduleを動的importする。全画像とbrowser終了が成功した場合だけ出力を更新する。
- file削除は静的importだけでなく `@require`、DOM文字列、bundle到達性を確認する。filenameはkebab-caseだが公開API名と配布物名へ機械適用しない。
