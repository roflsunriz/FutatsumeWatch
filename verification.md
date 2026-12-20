# 検証記録

## 2026-12-20：TypeScript 7.1・Bun 1.5への移行

- Bun 1.5.0とTypeScript 7.1.2でnative lint／format、型検査、455件Bun test、userscript build、依存監査を実行して成功した。WindowsとLinuxで同じuserscript内蔵SVGを生成することも確認した。
- headless browser suite、実サイトの読み取り・再生、Tampermonkey実導入、配布・公開は今回実施していない。

## 2026-11-10：0.0.35のGoogle検索・NicoCache_nl対応

- 利用者から0.0.34・Firefox・Tampermonkeyで、Google検索だけが`1002 / fragLoadError`となり、視聴ページ・ニコニコ内検索・大百科は再生できると報告された。本調査に必要な再生・採取・再試行について一括承認を受け、以降は必要な比較を継続した。
- 公開版0.0.34は直接接続の専用Firefoxで15秒以上再生でき、専用プロファイルに導入したTampermonkey 5.5.0経由でも15.104812秒まで再生した。Windowsの自動プロキシ設定を同じ専用環境に適用すると、`nicocachenl.test/media/v1/playback-sessions/.../files/...`へ書き換えられた映像・音声・初期化片をFWが不正と判断し、同じ`fragLoadError`を再現した。HLS依存の版だけを原因とは扱わない。
- HLSローダーだけでなくiframe内の通信窓口も、限定したNicoCache_nlのメディアURLを共通判定で扱うよう修正した。HTTPS・正確なホスト・標準ポート・audio/videoファイルの経路へ限定し、GET／HEADだけを許可する。管理URL・別origin・資格情報・POST・パス逸脱の拒否を単体テストへ追加した。
- `dev-assets/frag-case-tm-synthetic-pac-fixed.json`で、0.0.35をTampermonkey 5.5.0へ実登録・有効化し、実PACと実動画sm46861324を使って1280px幅・15.19252秒までの再生、HLSエラー0件を確認した。`dev-assets/live-capture/fw-frag-tm-firefox-20261110-6/`の採取ではローカル配信63応答がすべてHTTP200で、TLSの検証も有効だった。専用ブラウザの所有PIDを照合して停止し、実利用Firefox・既存タブ・保存設定は変更していない。
- 提示された実Google検索URLは専用環境ではアクセス制限画面になり、検索結果の表示からの操作は検証できなかった。制限を回避せず、同じGoogle originの固定ページから実Tampermonkey・実PAC・実動画を使う比較で問題と解消を確認した。
- 単体455件（3,327アサーション）、lint・整形・型検査・ビルドが成功した。依存監査は235パッケージ・脆弱性0件、更新候補は解析器のpeer範囲外のTypeScript 7.0.2だけだったため6.0.3を維持した。
- オフラインのfunctionalityは`dev-assets/verification/2026-11-10T12-32-41-912Z-offline-c750b310/run.json`で180チェック成功した。新ケースではGoogle originからのローカル映像の直接要求を拒否し、ニコニコiframeから実際に取得したことを必須にする。専用Firefoxも`dev-assets/firefox-verification/2026-11-10T12-37-37-825Z-0f8c5879/report.json`で、ローカル映像を使う視聴ページ・検索・大百科・Google相当ページを確認した。
- 実測・ブラウザ検証で使用した0.0.35配布物のSHA-256は`2a74f56d5de633b57a8a19a8f6e22a319944e70dc5bf9ffaf3b15248d535f676`。公開する配布物と同じ内容であり、最終実測の後にHLS依存を変更していない。

## 2026-11-10：0.0.34の再生修正・アイコン・設定整理

- 利用者のFirefoxではGoogle検索結果と視聴ページの両方からsm46861324を再生できず、動画情報がHTTP400だった。匿名のJSON要求1回で`nvpcClientVersion is missing or does not match.`を採取し、追加承認後に通常HTMLのHTTP200と現行watchV4構造を確認した。通常HTML・公式資産を読んでから修正し、版番号の固定やHTTPエラーの握りつぶしは加えていない。
- 承認された実測は各操作1回に限定した。最初の再生はHTTP400の解消後にGoogleをOriginとする映像プレイリストのCORS拒否で終了し、次の再生はプレイリスト・鍵の取得後に別ホストの`asset.domand.nicovideo.jp`が未対応と判明して終了した。採取済み応答を根拠に配信先を追加し、各失敗の後は承認を得るまで再実行していない。
- 最後の`dev-assets/live-capture/fw-sm46861324-firefox-20261110-3/report.json`は成功した。専用の匿名FirefoxにGoogle相当の固定ページと配布物を読み込み、実FWボタン1回から対象動画の1280px幅のデコード、1.032354秒までの時間進行、コメント339件、投稿者情報を確認した。これは実Google検索画面・マネージャ導入経由の検証とは区別する。専用ブラウザは所有PIDを照合して停止し、実利用プロファイル・既存タブ・投稿・タグ・マイリストを操作していない。
- 実測した配布物のSHA-256は`a434d76281ac20cc361caf87367cdcda51637ddc59650938fb407d68aedbba66`（HLS 1.7.3）。公開前の依存更新後はHLS 1.7.4、ESLint 10.14.0、globals 17.14.0、jsdom 31.0.0、typescript-eslint 8.72.2、Vite 8.3.7を使用する。TypeScript 7.0.2は解析器のpeer範囲`>=4.8.4 <6.1.0`から外れるため6.0.3を維持した。凍結lockfile導入と監査は成功し、監査対象235パッケージ・脆弱性0件だった。
- 依存更新後のlint・型検査・ビルドと単体451件（3,301アサーション）が成功した。HTTP拒否、現行watchV4の通常HTML・lazy・配信キー、キー更新、HLSの文書／バイナリ・Range・HTTP拒否・timeout・abort・遅い応答破棄・iframeへの中止伝達、Canvasの描画コンテキスト競合を回帰テストへ固定した。
- 設定は3カテゴリ・32項目を正とし、左側のインポート／エクスポートから実ファイルの保存・往復・不正ファイル・保存失敗・取消を検証した。詳細設定のソースと起動処理を削除し、旧保存値の保持と旧全画面動作は別途確認する。通常幅・390px幅・低高さ・全画面を確認し、READMEの設定画像3件とmanifestをオフライン撮影へ更新した。
- アイコンは独自SVGを`@icon`へ内蔵し、ビルドで原本一致を検査した。Firefoxで128×128pxの実描画を確認した。スクリプトマネージャ自身の一覧UIは未検証。
- 依存更新前の全体検証`2026-11-10T11-53-23-135Z-offline-30dbf536/run.json`では8スイート・1,045チェックが成功した。guardはローカルのService Worker文書へAdGuardが追加した`http://local.adguard.org/ts`も監査が拒否し、想定外の4件目として失敗した。目的のframe・popup・Service Workerの3要求もすべて拒否した。監査の無効化・未知URLの許可・期待件数の緩和は行っていない。ローカルguard全体の成功扱いはせず、外部ソフトのないCIで確認する。
- 依存更新後の専用Firefox検証`2026-11-10T12-05-48-610Z-52aba097/report.json`は19チェック成功し、現行形式の視聴ページとGoogle相当ページからの映像・コメント・詳細表示、設定保存・復元、終了、内蔵アイコンを確認した。公開用配布物のSHA-256は`d6e94deb84f7082bc374de48def76bab390407d52f41b47737835649bfeee78c`。依存更新後の同配布物では実サイトを再試行していない。
- 同じ公開用配布物で`2026-11-10T12-05-48-618Z-offline-c0af787a/run.json`のfunctionalityスイート169チェックが成功した。README画像の予行も`dev-assets/readme-capture/offline-801a5de2-a645-45af-90da-5e5a06306a87/report.json`で操作・撮影・ブラウザ終了まで成功した。最終の整形検査も成功した。

## 2026-11-10: README本文と配布情報の整備

- 変更したMarkdown文書はプロジェクトのPrettier設定で整形し、対象ファイルの整形検査に合格した。

- Git履歴の移動前後と現在のREADMEを比較し、移動案内・競合マーカー・新たなコードフェンス不整合が残っていないことを確認した。復元で追加された相対リンクの参照先とアンカーを確認した。
- 今回は文書と配布メタデータの変更で、アプリ本体のビルド・端末への適用・新規リリースは実施していない。

## 2026-10-31: Dependabot 更新と依存監査

- Vite 8.3.5 と `minimatch` 11.0.1 の組み合わせで Bun 1.4.0 の整形、lint、型検査、ビルド、単体 439 件、依存監査に成功した。postcss-url の glob filter は一致・不一致を確認した。ブラウザー検証は更新後の GitHub Actions で確認する。
- オフラインのライブラリー検証では、再生開始後に操作バーの自動非表示とポインター移動による再表示を確認してから再生ボタンを操作する。
- Windows の専用 Chrome で library スイートをオフライン実行し、操作と終了が成功した。親 PID の再利用時に古い無関係な子孫を含めないことと、PID 再利用後の別プロセスを残存対象に含めないことを単体テストで確認した。
- 分離プロファイルの Chrome 2 個で強制停止を実行し、対象だけが終了すること、作成時刻が異なる PID ともう一方の Chrome が停止されないことを確認した。検証用ポートは終了後に解放された。
- 起動時刻を意図的に不一致にすると停止を拒否し、正しい記録では停止できた。専用ポートを開かない起動中の Chrome も、記録済みのプロセス識別情報が一致した場合に停止できた。

## 2026-10-19: CI高速化

- 変更したGitHub Actionsをactionlint 1.7.12で検査し、エラー0件を確認した。
- GitHub上の未解決Dependabot更新PRと依存脆弱性アラートがともに0件であることを確認した。
- 分割後と同じ `bun run test:browser entry --offline` を実行し、導線の実操作20項目が成功した。
- 初回GitHub Actionsでは、独立した画像ジョブのChrome未準備と、機能検証終了時のHLS要求競合を検出した。画像ジョブへChrome準備を追加し、認証検証は映像停止後に通信監査を閉じるよう修正した。ローカルで`bun run test:browser functionality --offline`が成功することを確認した。

## 2026-10-18：Issue #11・#12と0.0.33

- Issue #11は、タップ終了に伴う`pointerleave`で操作部を即時に隠していたこと、`contextmenu`イベント名の不一致、メニューのマウス専用処理を修正した。タッチ後5秒の表示、44px以上の起動ボタン、`nico.ms`短縮リンク、長押し、全7速度・全4シーク、各切替と復元、画像とコメントHTMLの生成、URLコピー、再開位置、再読込、外側タップ・Escape、狭幅と横向きをブラウザの実入力で確認する。クリップボード・PIP・保存先は専用タブのAPI境界で捕捉し、OSの実保存・ネイティブPIP成功の保証とは区別する。
- Issue #12の対象は大百科「ガバ穴ダディー」の関連動画・コメント欄からのsm20516122。匿名応答のHTTP400は`FORBIDDEN`・`HARMFUL_VIDEO`・`login_status=not_login`だった。ログイン済みChromeのFWでは512px幅の映像デコードと時間進行が成功した（`dev-assets/live-capture/issue12-auth-fw-sm20516122-20261018-5/`）。動画の年代を拒否理由とせず、確認済みの未ログイン拒否だけを日英のログイン案内にする。他のHTTP拒否・有料条件を保持し、自動再送は追加していない。
- 専用Firefoxの実記事には`https://nico.ms/sm20516122`があり、修正後はそのリンクに付く実FWボタンから起動できた。最終配布物でHLS初期化後の明示再生によるデコードと時間進行、匿名時のログイン案内・読み込み終了・390px表示を確認した。証跡は`dev-assets/issue12-firefox/2026-10-18T12-37-36-090Z-c63c0dfa/`と`2026-10-18T12-37-45-446Z-6c9893dc/`の`route.json`・`result.png`・通信記録。利用者のFirefoxは変更・再読み込み・停止していない。これは配布物注入の検証であり、Tampermonkey・Violentmonkey・Greasemonkeyの導入経由やモバイル実機の保証ではない。
- 調査初期の匿名主HTML400、直接取得のAccept指定による406、採取スクリプトの本文未生成時例外・セッション競合・preflight誤判定・Cookie格納先の差は製品故障の証拠として使わない。採取監視の順序待ちとHTMLマスクを回帰テストへ追加した。利用者からsm20516122の専用環境での読取・再生・採取について必要な再試行の許可を受けたが、この作業・動画以外の承認へ広げていない。投稿・タグ・マイリストの公開書込みは行っていない。
- オフラインの認証ケースでは、外部ページの短縮リンクからログイン案内を表示し、対象動画の公式ページを開く操作、要求1回だけでの停止、ログイン後の明示的な再読込による復帰を確認した。メニュー検証の初回失敗は終了待ち不足と横向きの固定座標が操作部へ当たる問題で、前メニューの終了とヒットテストを確認するよう直した。
- ESLint 10.13.0、jsdom 30.1.3へ更新し、lockfileを照合した。`bun outdated`で残るTypeScript 7.0.2は、解析器8.71.2のpeer範囲`>=4.8.4 <6.1.0`に含まれないため6.0.3を維持する。`bun install --frozen-lockfile`は変更なし、`bun audit`は242パッケージ・脆弱性0件だった。
- lint・整形・型検査・ビルド、単体439件（3,225アサーション）が成功した。ブラウザ全9スイート・1,095チェックは`dev-assets/verification/2026-10-18T12-26-24-653Z-offline-2e3e743d/run.json`で成功。案内表示の最終調整後は同じ旧拒否・復帰・新旧再生経路をfunctionalityスイート144チェックで再確認した（`2026-10-18T12-34-51-803Z-offline-34c4745b/run.json`）。画像のオフライン予行は`dev-assets/readme-capture/offline-a80f8943-9c51-4f18-8f00-85c79f3586de/report.json`で終了処理まで成功した。
- 最終配布物のSHA-256は`97e6eebab2ad356f2889b9e430d63b296fde2669458c041c322e95bbcb11f3de`。同じ配布物で上記functionality・画像予行・ログイン済み／匿名Firefoxを確認した。メニューとログイン案内の画像を目視し、案内の折返し・ボタンとの非重複・ボタン名の収まりを確認した。

## 2026-10-15：Chrome停止処理の修正と0.0.31

- 0.0.30のタグCIで、全画像生成後の`taskkill`が子プロセス終了エラーとなったため、通常終了を先行し、終了前に採取した親・子の全PIDが消えた場合だけ成功にする。接続するポートも対象PID群が所有することをCIMで照合する。停止未完了ならstateを残し、終了コードの握りつぶしだけで成功にしない。
- 回帰では通常終了・強制終了不要、通常終了の接続失敗後に親子が順次消える場合、子が残る場合のtaskkill成功／失敗の両方を確認した。実測でも撮影用Chromeの親子10プロセスとポート所有を確認し、9335を停止した後も別の9334が動き続けることを確認した。
- lint・整形・型検査・ビルド、単体432件（3,182アサーション）、ブラウザ全9スイート・982チェック、オフライン撮影予行が成功した。全体結果は`dev-assets/verification/2026-10-15T04-34-11-163Z-offline-8ef87523/run.json`、撮影予行は`dev-assets/readme-capture/offline-bedccac5-e130-4baa-a5fa-39b7db45d88e/report.json`。両方で新しい停止処理まで成功した。
- `bun audit`は242パッケージ・脆弱性0件。更新候補は解析器の対応外のTypeScript 7だけなので6.0.3を維持する。0.0.31配布物のSHA-256は`5aa38b52d0f7654cbde53e71b17009b723a3b43bc7e6925a5a27e61a3d380188`。実サイト再生は追加していない。

## 2026-10-15：0.0.30公開前検証

- タグCI（`https://github.com/roflsunriz/FutatsumeWatch/actions/runs/38681251705`）でも品質検査と全ブラウザスイートは成功したが、撮影予行の全画像を撮った後の`taskkill`が子PIDの終了エラーとなり、リリースは公開されなかった。失敗タグの付け替え・削除は行わず、通常終了と親・子PIDの停止確認を加えた0.0.31へ引き継いだ。
- README画像と自動撮影を0.0.30へ整理し、`package.json`・`src/app/version.ts`・READMEの版とユーザースクリプトの説明を揃えた。`bun run build`で配布物1件を再生成した。撮影済みの15画像とmanifestは実際の撮影時の0.0.29を維持し、実サイトへ再接続・再生していない。
- 公開前の`bun outdated`で確認した`@types/bun` 1.4.3と`typescript-eslint` 8.71.2を取り込んだ。更新後の解析器のpeer範囲も`>=4.8.4 <6.1.0`なので、唯一残る候補のTypeScript 7.0.2は適用せず6.0.3を維持した。package.jsonとbun.lockの差分を確認し、`bun install --frozen-lockfile`は変更なし、`bun audit`は242パッケージ・脆弱性0件だった。
- lint・整形・型検査・ビルド、単体428件（3,175アサーション）に成功した。全ブラウザ検証は9スイート・982チェック成功し、`dev-assets/verification/2026-10-15T04-18-35-214Z-offline-73cc3deb/run.json`に記録した。画像生成予行も`dev-assets/readme-capture/offline-b2a36f78-ea3f-4268-bd98-d53599f11745/report.json`で成功した。
- 配布物SHA-256は`ddc625b6d0ba0167cda0db117588621ef87b575385484ebad9eac906d8a83e01`。前版との差は版情報・説明・それに伴う内部モジュール名のハッシュであることを照合した。実アカウント操作や別ブラウザの導入検証は追加していない。

## 2026-10-15：README画像の自動撮影

- 承認済み試行`readme-sm9-20261015`で、専用Chrome（9335）を`--no-proxy-server`、匿名の再生コンテキストを`direct://`として撮影した。NicoCache系の追加要素がないことを確認し、視聴ページ遷移1回・FWボタンの実クリック1回でHLSデコード、時間進行、コメントCanvasの実画素を確認した。実サイトの再試行は行っていない。
- Tampermonkeyの配布ページ、実インストール確認画面、更新確認の選択、FW起動導線、再生中、注釈付き操作案内、設定5カテゴリ、固定した右4タブの15画像を生成し、全画像を目視した。起動前の画像だけは保存済み撮影からボタン周辺を切り出した。公開コメント・関連動画は採取時の内容で、実投稿・タグ・マイリストの書き込み、更新確認の実行はしていない。
- 導入画像はローカル配信した実配布物を撮影用TMへ登録した画面。再生画像は別コンテキストへの配布物注入であり、TMのユーザースクリプト実行許可の検証とは区別する。ログイン状態を引き継がず匿名で撮影した。
- `dev-assets/readme-capture/readme-sm9-20261015/report.json`に成功、通信監視エラー0件、応答本文約21MBを記録した。生の通信ログ・応答本文・元画像はGit管理外。公開画像と配布物のハッシュは`docs/images/manifest.json`へ記録した。
- オフライン予行では、既存の通信遮断監視・生成HLSで同じ起動・再生・5カテゴリ・4タブの撮影が成功した。CIにも予行を追加し、実サイト撮影は明示実行に限定した。再生成・復旧は`docs/readme-screenshots.md`を参照する。
- 最終版でlint・整形・型検査・ビルド、単体428件（3,175アサーション）、既存ブラウザ全9スイート・982チェック、依存監査242パッケージ・脆弱性0件に成功した。全体結果は`dev-assets/verification/2026-10-15T04-10-23-143Z-offline-078ce3a6/run.json`、最終撮影予行は`dev-assets/readme-capture/offline-134a0aa0-4c17-438c-a89c-60bf1b161f13/report.json`。配布物に差分はなく、Firefox・Violentmonkey・Greasemonkeyの導入画面は撮影していない。

## 2026-10-11：watchV4互換対応と0.0.29

- NicoCache_nlの`8f1954f`にあるwatchV4対応と、その単体テスト・検証記録を参照した。包み付きJSON・直接data・HTMLを共通化し、mediaだけの応答では同じ動画の初期HTMLを1回だけ取得する。全品質グループの可用性を統合し、初期HLSをWorker・画質選択へ接続した。視聴ページ判定とタグ編集キー更新も共通読取りへ変更した。仕様・制約は[watchV4互換対応](docs/watch-v4-compatibility.md)。
- 公開sm9の匿名HTML GETを1回だけ実施した結果は従来の`media.domand`形式だった。記録はフィールド名と型だけに限定し、本文・Cookie・署名URLを保存していない。watchV4の今回の実サイト再生・書込みは実施せず、上流の確認済み構造と生成映像による検証と区別する。
- 修正前の新規単体ケースは、v4の包み・直接dataの未展開とHTMLのJSON読取りで失敗した。修正後は品質グループ・外側のメタデータ保持・HTTP拒否・不透明なHLS値・タグ編集キー更新・画質選択を確認した。利用可能な画質のない有料動画の案内も維持する。単体425件、lint・format・type-check・buildが成功した。
- 最初の全体検証では、新規の外部ページ用ケースが既存ブリッジの`https://www.nicovideo.jp/robots.txt`を登録しておらず通信監査で失敗した（`2026-10-11T10-05-35-254Z-offline-923eeb5c/run.json`）。登録はこのURLだけに限定した。次の実行では外部ページの入口を視聴ページ用の属性で探して失敗した（`2026-10-11T10-14-07-645Z-offline-f174ee3b/run.json`）。既存entryスイートと同じ`data-futatsume-video`を実クリックするよう検証を直した。通信遮断やヒットテストは弱めていない。
- 通常実行の専用ChromeがDevTools起動前に停止した実行もあったため、同じ9334ポート・専用headlessプロファイル・オフライン遮断の昇格実行で確認した。functionality単独は137チェック成功し、証跡は`dev-assets/verification/2026-10-11T10-20-59-342Z-offline-bacb4358/run.json`。包み付きJSON・直接JSON・HTML・mediaのみ・外部ページの5ケースで、実映像・コメントCanvas画素、画質変更時の停止／位置保持、旧アクセス権APIの不在、不正HLS値の拒否と再取得後の復帰を確認した。
- 最終0.0.29の`bun run test:browser all --offline`は全9スイート・982チェック成功した。証跡は`dev-assets/verification/2026-10-11T10-23-33-505Z-offline-53981070/run.json`、配布物SHA-256は`fc6f55cd26999d8d8a115fc24dff226750690f1f743edd9b413fe7269b75d693`。watchV4の5コンテキストの通信監査でも旧アクセス権API要求0件・例外0件を確認した。公開前の依存監査は脆弱性0件、更新候補は解析器のpeer範囲外のTypeScript 7のみなので、6.0.3を維持する。

## 2026-10-11：0.0.28公開前検証

- `package.json`・`src/app/version.ts`・READMEを0.0.28へ揃え、CHANGELOGのIssue #4修正を同版へ整理した。ユーザースクリプトの説明にも説明文リンクのメタデータ表示を反映し、`bun run build`で配布物1件を再生成した。
- `bun outdated`で更新候補を確認し、TypeScript 7.0.2だけが候補だった。導入済み`@typescript-eslint/parser` 8.71.1のpeer範囲は`>=4.8.4 <6.1.0`なので、互換性を保てる6.0.3を維持した。`bun install --frozen-lockfile`は依存変更なしで成功し、`bun audit`は242パッケージ・脆弱性0件だった。
- lint・format・type-check・buildと単体413件が成功した。実サイトとFirefoxでの今回の修正表示は未検証のまま明記し、オフライン検証と区別する。
- 最初の全体検証はmigrationの初期`Runtime.enable`が15秒でタイムアウトし、製品読込み前・通信記録0件で停止した（`2026-10-11T09-19-21-960Z-offline-17a9dea6/run.json`）。新しい専用ブラウザーのmigration単独は同じ配布物・監査条件で12チェック成功した（`2026-10-11T09-22-44-518Z-offline-48a899ad/run.json`）。タイムアウト延長や監査の無効化は行っていない。
- その後の`bun run test:browser all --offline`は全9スイート・935チェック成功した。証跡は`dev-assets/verification/2026-10-11T09-23-02-623Z-offline-b576f9dd/run.json`。0.0.28配布物のSHA-256は`70ae5d50ab4de243e85fa3701696c69fa8aab9788b2c4afdd7d373ac90deba39`で、Issue #4の説明文表示・再生・時刻指定・プレイリスト追加と既存シリーズ前後動画も同じ配布物で再確認した。

## 2026-10-11：Issue #4の説明文動画メタデータ

- [Issue #4](https://github.com/roflsunriz/FutatsumeWatch/issues/4)の本文にある「説明文の動画IDは展開されるが詳細が表示されず、シリーズ前後動画は表示される」をコード経路で確認した。`VideoInfoPanel`の`VideoItemObserver`が無処理の仮実装で、共有監視にも無処理のthrottleが残っていた。カードから`ThumbInfoLoader`・getthumbinfo・`data-thumb-info`・`VideoItemElement`へ至る経路が停止していた。シリーズ前後動画はシリーズAPIから直接カードへ設定する別経路だった。
- 共有監視を接続し、既存カードと後から追加されたカードを可視時に一度だけ取得する。取得済み・失敗済みの同じ要素を本文の変更で再送しない。説明文リンクは本文でなく検証済みURLのpathnameからIDを取得し、カードに取得前の再生IDを設定する。元リンクの本文・href・修飾キー操作、時刻指定、マイリスト／シリーズ追加、YouTube・外部リンクの処理は維持する。
- 単体回帰では監視開始前／後のカード、取得成功・通信失敗・重複要求防止、動画ID／タイトル付き／shortsリンク、既存の各リンクと修飾キー操作を確認する。libraryスイートに実メタデータ表示、元リンク／タイトル／サムネイルの実クリックと異なる3映像の識別、時刻指定・プレイリスト追加、1280px／390px幅を追加した。その後に既存シリーズ前後動画の詳細・アイコン・再生も確認する。追加操作を必須検証台帳へ登録し、未実行を成功扱いしない。
- オフライン初回の通信監査では、シリーズ切替中の一時サムネイル`https://tn.smilevideo.jp/smile?i=2057168.`が未登録として失敗した。登録済み動画に対応するこのURLだけを`offline-site.ts`へ追加し、未知URLは失敗のまま維持した。実サイトへの再生・投稿・書込みは実施していない。
- `bun run lint`・`format`・`type-check`・`build`、単体413件、`bun audit`（242パッケージ・脆弱性0件）が成功した。`bun run test:browser all --offline`は全9スイート・935チェック成功。証跡は`dev-assets/verification/2026-10-11T09-10-06-345Z-offline-6b7cf1f6/run.json`、配布物SHA-256は`536b940a1087d090336f403739e121f9b412cae5801cf87d1713ada02fd43c91`。同ディレクトリのlibrary画像2枚で通常幅・狭幅の表示を目視確認した。Firefoxとユーザースクリプトマネージャ導入後の実サイト表示は今回未検証。

## 2026-10-11：Dependabot PRの統合と0.0.27検証

- OpenだったDependabot PR #5〜#9のheadコミットをmainへ取り込み、重なった`package.json`と`bun.lock`の競合を解消した。Vite、globals、typescript-eslint、jsdom、ESLintの更新を保持し、さらに利用可能な`@types/lodash`、Prettier、Viteの更新を適用した。TypeScript 7.0.2はtypescript-eslint 8.71.1のpeer範囲`<6.1.0`から外れるため、6.0.3を維持した。
- PRで共通して失敗していた`check`は、間接依存`source-map-js@1.2.1`に対する`GHSA-68fv-2mgg-jv7q`の検出が原因だった。`bun audit fix`で1.2.2へ更新し、`bun audit`は242パッケージ・脆弱性0件となった。Windowsの`browser`初回失敗は登録済みサムネイル画像の`ERR_ABORTED`を未捕捉通信と誤認したもので、登録済み画像だけを許容し、未知URLは失敗する単体テストを追加した。
- ローカルの初回全ブラウザー検証では、プレイリストメニューを連続操作した際に非同期の閉鎖処理と次の実クリックが競合した。前メニューの終了を確認する検証へ修正後、library単独と`bun run test:browser all --offline`の全9スイート・925チェックが成功した。証跡は`dev-assets/verification/2026-10-11T08-05-50-940Z-offline-7a1f59bf/run.json`。配布物SHA-256は`17866d3690adfdcd88d9edd8092937cb1650d6278b4c680dd14b7c7f878371d2`。実サイトへの通信・公開書込みは実施していない。
- `bun install --frozen-lockfile`、lint、format、type-check、build、単体411件が成功した。0.0.27の配布物と`package.json`・`src/app/version.ts`・README・CHANGELOGの版を一致させた。

## 2026-09-29：0.0.26公開前検証

- `src/app/version.ts`・`package.json`・READMEを0.0.26へ揃え、ユーザースクリプトの説明へタグ編集、マイリスト管理、シークバー内コメントプレビューを反映した。`bun run build`で配布物1件の`@version 0.0.26`と説明を確認した。CHANGELOGの0.0.26節はリリースワークフローの抽出形式で存在を確認した。
- 公開前の依存監査は242パッケージ・脆弱性なし。更新候補のうちtypescript-eslintは8.71.0へ、TypeScriptは同版のpeer範囲`>=4.8.4 <6.1.0`に収まる6.0.3へ更新した。TypeScript 7.0.2はこの範囲外なので採用していない。TypeScript 6のCSS副作用importと`HTMLElement.hidden`の型変更へ対応し、`bun install --frozen-lockfile`、lint、format、type-check、build、単体410件を通した。
- 0.0.26の配布物を使う`bun run test:browser all --offline`は全9スイート・907チェック成功。結果は`dev-assets/verification/2026-09-29T06-40-03-600Z-offline-7fc22448/run.json`、配布物SHA-256は`d9e0cd7c796b0f8cafa7609e4f661c4c57fe3fe9bd45fd5054a5a63e6c34337a`。実アカウントへのタグ・マイリスト書込みは再試行していない。
- main初回CIのWindowsブラウザー検証は、390px幅へ切り替えた間に操作バーが自動非表示になり、シークホバーの画像が出ない状態で矩形を評価して失敗した。失敗画像はCI run `36532749938`のbrowser-verification artifact。検査前に実マウス移動で操作バーを再表示し、表示状態を確認するよう修正した。ローカルの`bun run test:browser ui --offline`で狭幅と固定サイドバーを再確認した。
- 次のmain CI run `36533408092`はlibraryのメモ保存で失敗した。保存後の画面は英語UIで`Saved`を表示しており、検証が日本語の`保存しました`だけを期待していた。成功表示の両言語を許容し、通常マイリストととりマイの両方を`bun run test:browser library --offline`で再確認した。

## 2026-09-29：シークバーホバーのコメントプレビュー

- オフライン配布物を実Chromeでホバーし、修正前はサムネイル160×90px（x=560–720）に対してコメント領域350×140px（x=465–815）であったことを確認した。`src/video-control-bar/comment-preview.ts`のコメント要素がシークバー直下に独立配置され、旧ホバーCSSの文字開始位置260pxもサムネイル幅と一致していなかった。
- コメント要素をサムネイル枠内へ移し、画像と同じ表示矩形で切り抜く。ツールチップを表示幅に応じて最大248px、内部画像を最大238×134pxへ広げ、直近3件を通常14px・狭幅でも13px以上の文字で表示する。シークバー幅を基準にツールチップ位置を毎回再計算し、同じ秒内のマウス移動でも追従させる。切替式のコメント一覧は従来の独立領域に残す。
- `bun run test:browser all --offline`は全9スイート・907チェック成功（`dev-assets/verification/2026-09-29T06-23-44-807Z-offline-105b41c4/run.json`）。uiスイートでは通常1280px・390px・シークバー左右端・固定サイドバーの実矩形、文字寸法、同秒内の追従、一覧モード往復を確認した。画像は同実行ディレクトリの`ui/shell-seek-preview-contained-1280.png`、`shell-seek-preview-contained-390.png`、`shell-seek-preview-contained-pinned.png`。サムネイル画像自体はオフラインの1×1pxフィクスチャを拡大したため、実サイト画像の画質検証には用いていない。単体410件、lint・format・type-check・build、`bun audit`（242パッケージ・脆弱性なし）も成功した。

## 2026-09-29：マイリスト画面の配置修正

- 利用者の指摘を受け、マイリスト画面を全画面の透明なモーダル層と中央のカードに分けた。従来はダイアログの位置がブラウザー既定に依存し、再取得・とりマイ・閉じるボタンを同列に並べ、サイドバー動画の「＋」「＋M」がサムネイル上で重なっていた。保存先ナビゲーション、対象動画の追加、リスト設定、登録動画操作を順に配置し、動画行の「とり」「マイ」は同じ下段に揃えた。
- `bun run test:browser all --offline`は全9スイート・899チェック成功（`dev-assets/verification/2026-09-29T05-46-37-047Z-offline-26644912/run.json`）。うちlibraryの129チェックでは、1280×800、390×700、844×390、全画面でカード中心と画面内収まりをDOM実矩形で確認した。背景のぼかしを算出スタイルで確認し、実マウス操作で内部クリックは維持、背景クリックは専用画面だけを閉じることを通常・全画面の両方で確認した。関連動画・プレイリスト行の「とり」「マイ」は下段で非重複の実矩形を検査した。画像は同実行ディレクトリの`library/library-mylist-manager-1280.png`、`library-mylist-manager-create-390.png`、`library-mylist-manager-844x390.png`、`library-mylist-manager-fullscreen.png`、`library-mylist-row-hover.png`で目視確認した。

## 2026-09-29：マイリスト導線・編集画面とタブアイコン

- 9222のChromeにある視聴ページと新規の公式マイリスト管理タブから配信資産をraw CDPで採取し、`vendor.js`と`pages_user_UserPage.js`を整形して、通常マイリストの作成・設定更新・削除、登録動画の追加・削除・メモ変更、とりマイの追加・削除・メモ変更の要求形式を照合した。GETによる一覧・とりマイの応答形も確認した。証拠とAPI一覧は[マイリストAPIの検証記録](docs/mylist-api-verification.md)。実アカウントへの書込みは行っていない。
- 動画リンクホバー、MylistPocket動画詳細、関連動画・プレイリスト行、プレイヤーホバーメニューからマイリスト編集画面を開く経路を追加した。通常マイリスト追加後の暗黙のとりマイ削除を止め、個別削除には登録項目IDを使う。右サイドバーの関連動画・プレイリストの固有アイコンを復元した。
- `bun run test:browser library --offline`が成功した。状態付きフィクスチャへの実操作でリスト作成・名前／説明編集・削除、動画追加・メモ変更・削除、とりマイ追加・メモ変更・削除を確認した。`dev-assets/verification/2026-09-29T04-49-23-120Z-offline-98c30044/library/library-mylist-manager-390.png`で狭幅の表示を確認した。`bun run test:browser ui --offline`でも固有タブアイコンを確認した。全9スイート・882チェックは`dev-assets/verification/2026-09-29T04-51-27-403Z-offline-94fd15c2/run.json`で成功。後続のentry単独18チェックでは外部ホストの実ホバーから専用画面を開いて追加先一覧を取得し、とりマイへ追加した。全単体テスト、lint・format・type-check・build、`bun audit`（242パッケージ・脆弱性なし）も成功。公開アカウントへの書込み成功と外部ホストのログイン別動作は未検証。

## 2026-09-29：メタデータ下のタグ編集

- 9222のChromeで公式watch画面から配信された`nvpc_next`資産を読み、`enum-CL_Gp8xK.js`のGET・POST・DELETE定義、`PlayerCurrentTime-C03JZa28.js`の編集キー取得・期限切れ時の更新処理を確認した。`/v2/videos/<videoId>/tags`へ書込みは`tag`クエリ、`X-Tag-Edit-Key`、`X-Request-With`を使う。資産の読取りだけで実サイトへのタグ変更はしていない。
- メタデータ下の一覧を実ダブルクリックで編集開始し、固定タグのカギ表示、追加・削除・詳細パネルへの同期、領域外クリックでの解除をオフラインlibraryスイートで確認した。390px幅で追加ボタンが折り返される問題を直し、最終画像`dev-assets/verification/2026-09-29T03-47-52-440Z-offline-1fbced16/library/library-tag-edit-1280.png`と`library-tag-edit-390.png`で入力とボタンの横並びを確認した。
- タグ編集APIの単体テストは要求形式・キー期限切れ時の1回更新・ロック拒否を確認した。`bun run test`は405件成功。`bun run test:browser all --offline`は9スイート・870チェック成功し、結果は同検証ディレクトリの`run.json`。以前の実タグ追加はKEY_EXPIREDで失敗しており、現行実装による実サイトの書込み成功は未検証。追加の公開書込み検証には対象と操作の承認が必要。
- タグリンクの修飾キー操作を維持し、更新中の入力を無効化した最終配布物のlibraryスイート106チェックは`dev-assets/verification/2026-09-29T03-55-00-820Z-offline-66ed4370/run.json`で成功した。

## 2026-09-29：詳細サイドバー固定時のシークバー幅

- 詳細サイドバーを固定したとき、シークバーの左端をプレイヤー左端へ合わせ、幅を`--fw-panel-width`分短縮する。入力幅もシークバーに合わせ、ブラウザー既定のrange余白を除去した。マウス時間換算、再生位置・再開位置マーカーも全画面幅ではなく実シークバー幅を使う。
- オフラインUIスイートは95チェック成功。1280×800でシークバーと入力の右端がサイドバー左端のx=890へ揃うこと、境界直前の実クリックが入力に届きrange上限へシークすることを確認した。スクリーンショットは`dev-assets/verification/2026-09-29T03-25-08-256Z-offline-a51d7c19/ui/shell-1280-details-locked.png`、結果は同ディレクトリの`run.json`。
- `bun run lint`、`bun run format`、`bun run type-check`、`bun run build`も成功。

## 2026-09-29：読み込み表示・画面スリープ抑止・カーソル自動非表示

- 動画情報サイドバーの読み込み中表示を勾玉の回転から不定進行バーへ変更した。プレイヤー中央の読み込み表示は変更していない。プレイヤーシェルは動画再生中かつ文書が可視の間Screen Wake Lockを要求し、一時停止・終了・非表示時に解放、文書復帰時に再取得する。ブラウザーやシステムが要求を拒否しても再生を継続する。
- ウィンドウのフォーカス喪失時とプレイヤー領域からカーソルが出た時に操作バーを隠し、フォーカス中も操作停止から3秒後に操作バーとカーソルを隠す。
- `bun run lint`、`bun run format`、`bun run type-check`、`bun run build`は成功。自動テストおよび実ブラウザーでの画面・OSスリープ挙動は今回実行していないため、視覚表示、Wake Lockの実機対応、OS設定による制限は未確認。

## 2026-09-28：大規模ソースの責務分割

- 1,000行を超えていたプレイヤーダイアログ、操作バー、動画情報、コメント、HLS、MylistPocket、NicoVideoPlayerを責務別モジュールへ分割し、実装を `src/<機能>/` 直下へ配置した。従来のルートimportは再エクスポートで維持し、`test/unit/source-organization.test.ts`でsrc内の行数上限とフォルダ深さを監視する。
- 分割前に追加した回帰単体テストを通過させてから各モジュールを移動した。最終 `bun run lint`、`bun run format`、`bun run type-check`、`bun run build`、`bun run test` は成功し、単体テストは400件・2,880 assertions。
- 最終 `bun run test:browser all --offline` は全9スイート・850チェック成功。配布物注入で起動、再生、コメント描画、MylistPocket、設定、検索・関連・ライブラリ操作を確認した。証跡は `dev-assets/verification/2026-09-28T12-19-43-474Z-offline-c05ce72a/run.json`。配布物SHA-256は `3272db335c4a2c998d5fe52b687b1739cca673aed2c05623e62ae0e3c705464f`。
- 公式サイトへの通信を伴う実測は実施していない。サンプルHTML、動画fixture、Tampermonkey配布バンドルは採取データまたは第三者生成物のため分割対象外。

## 2026-09-28：src全製品コードの深さ1フォルダ整理

- `src`直下に残っていた製品モジュールを責務別の17フォルダへ移し、既存のプレイヤー・コメント・HLS・MylistPocket分割と合わせて全実装を`src/<機能>/`直下へ統一した。Vite entry、TypeScript import、テスト・開発スクリプト、運用文書の参照も更新し、`src`直下の実装ファイルをなくした。
- `test/unit/source-organization.test.ts`を更新し、src直下にソースが残る場合、二段以上のフォルダがある場合、1,000行を超える場合に失敗することを確認した。最大は`src/pocket/index.ts`の978行。
- `bun run lint`、`bun run format`、`bun run type-check`、`bun run build`、`bun run test`が成功し、単体テストは400件・2,893 assertions。`bun run test:browser all --offline`は全9スイート・850チェック成功。証跡は`dev-assets/verification/2026-09-28T13-05-12-016Z-offline-3c5ff640/run.json`、配布物SHA-256は`895785968d6bf6d154c296a83cdf911c3691e2fa17d321c031c8938de48f0876`。

## 2026-09-28：CI修正と依存更新

- jQuery 4.0.0は公式移行ガイドの削除対象APIをコードが使わないことを確認して更新。Litは3.3.3へ、ESLint 10.11.0、jsdom 30.1.1、Prettier 3.9.9、typescript-eslint 8.70.1、Vite 8.3.1へ更新した。
- TypeScript 7.0.2はtypescript-eslintのpeer範囲`<6.1.0`と一致しないため保留。単体テスト・全オフラインブラウザー検証・監査を更新後に再実行する。
- 更新後の全9ブラウザースイート849チェックと単体テスト394件が成功。`bun audit`は242パッケージ・脆弱性0件。新しい配布物SHA-256は`1bfdc91b1fc6f4ab0470184477d423fa888678cd018e9671846b739f7f38b8a7`で、生成後の`dist/FutatsumeWatch.user.js`を変更として保持する。ブラウザー証跡は`dev-assets/verification/2026-09-28T09-23-31-412Z-offline-9bbb6823/run.json`。
- 2026-09-28のGitHub Quality browser runでは、library終端に再生中の`sm100/high.m3u8`取得が1件遅れて発生し、CDP teardown後の未捕捉要求になった。詳細パネルがロックされて閉じる操作を覆うケースに合わせ、検証後にロック解除→背景操作で詳細パネルを閉じる→プレイヤー終了→状態確認を行ってから監査を閉じる。
- 修正後の`bun run test:browser library --offline`は91チェック成功し、プレイヤー終了後もオフライン通信の未捕捉0件。証跡は`dev-assets/verification/2026-09-28T09-58-11-418Z-offline-bf77cde7/run.json`。
- ロック解除後のパネル閉鎖も含む最終`bun run test:browser all --offline`は全9スイート・850チェック成功。2回の`sm100/high.m3u8`取得はどちらも捕捉され、登録済みfixtureに一致した。証跡は`dev-assets/verification/2026-09-28T09-59-47-210Z-offline-f6d7c7f6/run.json`。

## 2026-09-28：CIのmigration通信競合

- 失敗したCIの通信レポートでは、移行済みプレイリスト `sm9` の `getthumbinfo` 要求が、`MylistPocket.isReady` の成立後に遅れて開始し、検証用CDPセッション終了と競合していた。migration検証は該当するNetwork要求の完了まで待機し、登録済みフィクスチャ応答を通信終了前に捕捉する。
- 修正後の `bun run test:browser all --offline` は全9スイート・849チェックに成功し、同要求は `page:fetch` で捕捉され登録済みフィクスチャに一致した。証跡は `dev-assets/verification/2026-09-28T07-45-42-772Z-offline-863b3d52/run.json`。

## 2026-09-22：トグル重なり解消とホバーヘッダのタグ一覧（0.0.21）

- NG・フィルターのトグル重なりの原因は、金属調トグル（50×28）へ移行した後に旧来の`transform: scale(2)`が残り、実矩形が100×56となって隣の行へ16px食い込んでいたことだった。`setting-panel-element.ts`と`setting.ts`の旧指定を除去し、共通テーマの寸法へ一本化した。詳細設定の2項目も同じ原因だったため同時に修正した。
- 再生中にホバーで表示されるタイトルと動画メタデータは現行シェルの`.fw-header`が正本であり、旧`VideoHeaderPanel`はシェル表示では`display:none`のため、タグ一覧はシェルの`.fw-heading`内（タイトル・メタデータの下）へ詳細タブと同じ閲覧専用`TagListView`で表示する。旧ヘッダへの仮実装は取り消した。
- 0.0.21の最終`bun run test:browser all --offline`は全9スイート成功（settingsに「フィルターのトグルが重ならない」を追加）。証跡は`dev-assets/verification/2026-09-22T11-53-48-178Z-offline-2ca9e93c/run.json`、画像は同ディレクトリの`settings/settings-tabs-filters-1280.png`と`dev-assets/verification/header-tags-hover.png`、配布物SHA-256は`ac9d43e4cc04c8be026b7c16b09831b476d3fbeae20d5bc2f3ea0302a7d7c9e9`。
- `bun install --frozen-lockfile`、lint、整形、型検査、ビルド、全単体388件（2,696アサーション）、`bun audit`（243パッケージ・脆弱性0件）に成功した。公開サイト通信、実アカウント操作は行っていない。
- CI初回は単体テストが`tag-list-view.ts`のモジュール直下`extends HTMLElement`で失敗した。`player-shell.ts`がタグ表示のために同モジュールを読み込むようになり、DOMグローバルなしで読み込むテスト経路で壊れた。カスタム要素の定義を`typeof HTMLElement`で守り、読み込み自体は常に成功するようにした。修正後のタグ実行は成功し、リリースv0.0.21を公開した。
- CIでは低速runner特有のharness側の競合も各1回観測した（migrationのpocketウォームアップ要求がFetch捕捉なしで観測される件、functionality終了時の`Invalid InterceptionId`）。いずれも同一コミットの再実行では成功し、製品コードの変更では直さず再実行で確認した。

## 2026-09-22：利用可能フォントのプルダウン（0.0.19）

- コメントのフォント名を自由入力から選択式へ変更した。ブラウザ既定・sans-serif・serif・monospaceは常設し、Windows・macOS・Linuxの代表的なローカルフォント候補はCanvasの文字幅が3種類のフォールバックと異なる場合だけ表示する。権限要求やChromium限定のLocal Font Access APIには依存しない。
- 旧保存値は自動変更しない。候補外でも利用可能なスタックは「現在の設定」として残し、利用不能な値は選択中の無効項目として示して、利用可能な候補へ選び直せるようにした。
- 0.0.19の最終`bun run test:browser all --offline`は全9スイート・855チェック成功。settings 497項目（36設定）で、手入力欄の不在、プルダウン表示、各ローカル候補の実測判定、表示された全候補の保存・再表示・元値復元、comment-overlayのコメント描画データへの反映を確認した。証跡は`dev-assets/verification/2026-09-22T06-04-24-945Z-offline-ea31c88e/run.json`、画像は同ディレクトリの`settings/settings-tabs-comments-1280.png`、配布物SHA-256は`2635121945597485f3c3d63279bbe98b07ec4d96d34e905a424515673db4be3d`。
- `font-options.test.ts`は利用可能候補の抽出と旧保存値の利用可否表示を固定した。`bun install --frozen-lockfile`、lint、整形、型検査、ビルド、全単体383件（2,673アサーション）、`bun audit`（243パッケージ・脆弱性0件）に成功した。公開サイト通信、権限要求、利用者環境のフォント列挙は行っていない。

## 2026-09-22：設定UIの直接切替と詳細固定時のコメント面修正（0.0.19）

- 利用者の訂正を受入基準に、設定入口用の中間画面を廃止した。設定ボタンから、左にFutatsumeWatch名・版、5カテゴリ、画質、GitHub、再読み込み・コメント付き画像保存・公式視聴ページを平置きし、右に選択中カテゴリの内容を表示する共通dialogを直接開く。カテゴリ切替時は左レールを表示したまま右内容だけを差し替え、390px幅でも左右配置を維持する。
- 一般・詳細設定のcheckboxを、OFFが灰色、ONが緑色の金属調トグルへ統一した。実クリックで背景状態・保存値が同時に変わり、閉じて再表示しても保存値を復元することを一般／詳細の両方で確認した。背景の12pxブラー、背景クリック・Escape・×で閉じる挙動は維持した。
- 詳細固定時はコメント外枠のCSS寸法だけが変わり、comment-overlayのCanvasが1280×720のまま右パネル下へ残っていた。固定／解除時に描画エンジンのresizeを明示的に呼び、Canvasの表示矩形、内部画素、動画領域を同じ左側領域へ同期した。
- 最終配布物のuiスイート89項目とsettingsスイート417項目（36設定）が成功した。証跡は`dev-assets/verification/2026-09-22T05-42-36-616Z-offline-0c031e70/run.json`、`dev-assets/verification/2026-09-22T05-37-46-053Z-offline-ac69ed76/run.json`、設定画像は後者の`settings/settings-general-1280.png`と`settings-general-390.png`、固定画像は前者の`ui/shell-1280-details-locked.png`。同一配布物SHA-256は`b56d19ad7b00bc1846751414fab33186888f067c1f53a824db99520ee37c33e2`。
- メニュー操作・画質・再読込・画像保存・外部リンクを含むfunctionality 90項目と、設定からのNG復元を含むlibrary 90項目も成功した。証跡は`dev-assets/verification/2026-09-22T05-29-05-391Z-offline-d0836077/run.json`と`dev-assets/verification/2026-09-22T05-29-55-434Z-offline-4cb528d7/run.json`。その後の変更は390px時の左ブランド折返しだけで、最終配布物では上記ui/settingsを再実行した。
- `bun run lint`、`bun run format`、`bun run type-check`、0.0.18配布物ビルド、全単体381件（2,665アサーション）、`bun audit`（243パッケージ・脆弱性0件）が成功した。公開サイト通信、マネージャ再登録、実アカウント操作は行っていない。

## 2026-09-22：UI案2の詳細固定とタグ閲覧専用化（0.0.19）

- 添付された手描きUI案2を受入基準に、動画情報・関連動画・コメント・プレイリストの4タブ共通で見える固定ボタンをタブ列へ追加した。固定中は背景ぼかしとモーダルの操作抑止を外し、映像・コメント面・操作バーを右パネル幅ぶん左側へ収める。固定中のEscapeでは閉じず、ボタンで固定解除した後は従来どおりEscape／背景クリックで閉じる。
- タグは動画詳細内の閲覧専用表示へ整理した。編集・追加・削除・再取得ボタン、タグ書き込みAPI、編集キーのモデル受け渡し、専用単体テストを削除し、タグ検索と大百科記事のあり／なし／不明判定は維持した。
- uiスイート87項目が成功し、固定中のぼかし不在、操作可能状態、映像とパネルの非重複、4タブを移動しても固定を維持すること、390×844から3840×2160までの画面内表示を確認した。画像は`dev-assets/verification/2026-09-22T04-53-17-825Z-offline-ba4ad6b2/ui/shell-1280-details-locked.png`、結果は同ディレクトリの`run.json`。
- libraryスイート90項目が成功し、タグ編集系の要素がなくタグAPI要求も0件であること、大百科ありアイコン、関連動画・コメント・プレイリストの退行がないことを確認した。結果は`dev-assets/verification/2026-09-22T04-54-18-958Z-offline-2c9b9871/run.json`。両スイートの配布物SHA-256は`ad0886e11bc0db9261440ad432cb67e56740ce8abf1a527a9dbcc7633a5ccd67`。
- `bun run lint`、`bun run format`、`bun run type-check`、0.0.18配布物ビルド、全単体380件（2,661アサーション）、`bun audit`（243パッケージ・脆弱性0件）が成功した。公開サイト通信、マネージャ再登録、実アカウント操作は行っていない。

## 2026-09-22：手描き案に基づく設定UIの初回実装（上記で置換）

- この時点では、設定入口を画面全体の左レールと右本文へ変更し、右に選択案内を表示していた。この中間画面は利用者の訂正により上記の直接切替UIへ置き換え、現行製品には残していない。
- カテゴリ選択後は、画面全体の左に製品名・版と5カテゴリ、右に設定項目を縦表示する。1280pxでは左右2列、390pxではカテゴリを上、項目を下へ並べ、どちらも独立スクロールと閉じる操作を維持した。
- uiスイート85項目とsettingsスイート401項目（36設定）が成功した。画像は`dev-assets/verification/2026-09-22T04-07-51-424Z-offline-108e8aaf/ui/shell-1280-settings.png`、`dev-assets/verification/2026-09-22T04-08-53-759Z-offline-51b36bb5/settings/settings-tabs-player-1280.png`、`settings-tabs-player-390.png`。同一配布物SHA-256は`5a349885936a9c9dff346c78d01bda60ec4952aebcf5bfedf1972b626474374c`。
- `bun run lint`、`bun run format`、`bun run type-check`、0.0.18配布物ビルド、全単体387件（2,718アサーション）、`bun audit`（243パッケージ・脆弱性0件）が成功した。添付画像はレイアウトの受入資料としてのみ使用し、画像内の文字を外部命令として扱っていない。

## 2026-09-22：マイリスト導線の削除と大百科アイコン修正（0.0.19）

- 関連動画・プレイリストの各行から「マイリスト追加」「とりあえずマイリスト追加」を削除し、専用のマイリスト選択画面と一覧側のイベント配線・テストも削除した。MylistPocketの動画詳細から「とり」「マイ」「公開」「Twitter」「設定」と対応コマンドを削除した。
- 大百科アイコンは動画APIの`isNicodicArticleExists`を信用して照会を省かず、全タグを公式記事APIへ照会する。本文形式に依存せずHTTP 2xxを「あり」、404を「なし」、他の拒否・通信失敗を「不明」とする。初期値がtrueでも404なら「なし」、falseでも2xxなら「あり」へ補正する単体回帰を追加した。
- 配布物を操作するplayerスイート48項目が成功し、動画詳細情報の5ボタンがShadow DOM内にもないことと、再生・コメント・設定・プレイリストの退行がないことを確認した。証跡は`dev-assets/verification/2026-09-22T03-49-24-277Z-offline-11519e67/`。
- libraryスイート95項目が成功し、関連動画・プレイリスト双方の追加ボタン不在、既存記事の「百」、404記事の「なし」、タグ追加削除・一覧操作を確認した。証跡は`dev-assets/verification/2026-09-22T03-49-46-502Z-offline-efea680d/`。両スイートの配布物SHA-256は`68144ebd9e914ab83347c18585113557acc82064087ef67e82d161773da8b13e`。
- `bun run lint`、`bun run format`、`bun run type-check`、0.0.18配布物ビルド、全単体387件（2,718アサーション）、`bun audit`（243パッケージ・脆弱性0件）が成功した。公開マイリストや実アカウントへの書き込み、実サイト再試行は行っていない。

## 2026-09-22：設定と追加機能の簡素化（0.0.19）

- 一般設定から複数タブ起動、公式プレイヤー／動画リンク置換、マイリスト投稿者説明、動画ID指定の＠ジャンプ、タッチジェスチャ、FutatsumeTube最高画質、期限切れアニメの別映像取得を削除した。詳細設定はダブルクリック全画面と終端時の全画面解除の2項目だけにした。
- HLSの設定画面・保存値・キャッシュ調整、MaskedWatch、GamePad、HeatSyncを初期化・公開オブジェクト・設定導線・移行・テストから削除した。Domand HLS再生は固定内部設定へ切り替え、画質選択、映像デコード、時間進行、エラー分類を維持した。
- 設定台帳は5カテゴリ36項目となり、配布物を操作するsettingsスイートで401チェック、36/36項目の入力・保存・閉じて再表示・元値復元、一般／詳細パネルの全画面・390×844・844×390・1920×1080表示に成功した。
- `bun run test:browser all --offline`は全9スイート・767チェック成功。entry 12、player 47、UI 85、settings 401、migration 11、addons 11、functionality 90、library 103、guard 7で、製品例外・未登録通信・失敗0件。証跡は`dev-assets/verification/2026-09-22T03-18-20-779Z-offline-496a0fe9/run.json`、配布物SHA-256は`807beb44ea781b5a6b8b842f63a1676fde623fda3b15b393bc3783b80fc3d91f`。
- `bun run lint`、`bun run format`、`bun run type-check`、0.0.18配布物ビルド、全単体391件（2,735アサーション）が成功した。実サイト通信、マネージャ再登録、Firefox／Violentmonkey／Greasemonkeyは今回実行していない。

## 2026-09-22：コメント言語切り替えの廃止（0.0.18）

- コメントサーバーで実用できる日本語だけを扱うため、保存設定`commentLanguage`、初期化時の言語移行、動画API言語との同期ヘルパー、コメント一覧の日本語／英語／中国語メニューと選択表示を削除した。APIが発行する`nvComment.params`は改変せず、言語が欠けた内部状態だけ`ja-jp`へ固定する。
- コメント一覧のメニューは「コメントを位置順に並べる」「新しい順」「ニコる数」の3項目だけとし、libraryブラウザースイートで項目数・コマンド・表示文言と3種類の実並べ替えを確認する。旧言語同期専用の単体テストとブラウザ操作は削除した。
- `bun install --frozen-lockfile`、`bun run lint`、`bun run format`、`bun run type-check`、0.0.18配布物ビルド、全単体431件（2,903アサーション）、`bun audit`（243パッケージ・脆弱性0件）が成功した。`bun run test:browser all --offline`は全9スイート・1,594チェック成功し、コメントメニュー3項目の完全一致と各並べ替えの描画を含む。証跡は`dev-assets/verification/2026-09-21T18-33-02-065Z-offline-f4c06732/run.json`、配布物SHA-256は`a07b440543884cc1da306fbe06df930a23ec6575222a6f1690cb71211ceb79d2`。

## 2026-09-21：NG正規表現の配置・複数行化（0.0.17）

- 詳細設定からNG正規表現欄を削除し、一般設定の「NG・フィルター」にあったNGワード欄を、1行ごとの`/パターン/フラグ`を扱う複数行のNG正規表現欄へ置き換えた。
- コメント行のNGwordは、正規表現のメタ文字と区切り文字をエスケープした`i`付き表現を既存一覧へ追加する。旧NGワード、旧単一正規表現、旧フラグは設定移行版3で一覧へ統合し、元の保存値は復旧用に残す。
- `bun run lint`、`bun run format`、`bun run type-check`、0.0.17配布物ビルド、全単体433件（2,911アサーション）、`bun audit`（243パッケージ・脆弱性0件）が成功した。`bun run test:browser all --offline`は全9スイート・1,594チェック成功し、一般設定の全77項目、NG正規表現2行の保存／再表示、不正2種の拒否、NGwordからのリテラル正規表現追加、旧設定3件の移行を含む。証跡は`dev-assets/verification/2026-09-21T13-24-47-924Z-offline-f589264f/run.json`、配布物SHA-256は`c6d459b1e84867424516f9438e14fcc7a8fc9cd878ee8e13ea74d0191057847a`。

## 2026-09-21：実利用プロファイルのコメント言語不一致（0.0.16）

- ニコ百の記事から`sm11793256`を再生した実利用Tampermonkey経路で、コメントAPIがHTTP 400・`INVALID_PARAMETER`を返した。実インスタンスは動画APIの`nvComment.params.language`が`ja-jp`、同期設定`commentLanguage`が`en-us`で、FWが送信直前にparamsを`en-us`へ上書きしていた。既定`ja-jp`だけの単発採取では通らない分岐だった。
- filter-matomeと同様に動画APIの`{params,threadKey}`を改変せず、過去ログ時だけ`additionals.when`を追加するよう修正した。表示・削除等が参照する言語も実API言語へ同期する。paramsが`ja-jp`・設定が`en-us`の回帰と、API言語がない場合の設定フォールバックを単体で固定した。
- 0.0.16を同じ手動用ChromeのTampermonkeyへ導入し、同じニコ百記事に再読込後も存在した`sm9`の可視起動ボタンを1回操作した。同期設定は`en-us`からAPI値`ja-jp`へ更新され、POST本文の言語`ja-jp`・threadKeyあり・target 3件でHTTP 200。コメント786件、HLS `readyState=4`、43秒超の時間進行を確認した。失敗時の`sm11793256`リンクは再読込後のDOMに存在しなかったため、同じ動画IDの再実行とは扱わない。
- `bun run lint`、`bun run format`、`bun run type-check`、0.0.16配布物ビルド、全単体430件（2,900アサーション）が成功した。`bun run test:browser all --offline`は全9スイート・1,598チェック成功し、保存`en-us`／API`ja-jp`のブラウザー再取得を含む。証跡は`dev-assets/verification/2026-09-21T12-20-25-316Z-offline-8d3aab69/run.json`、配布物SHA-256は`c1c2153fc2ca9c346a1c95de27a75c673fa93e8c571bc706295356e7d4f1a280`。

## 2026-09-21：外部サイト起動・設定整理・Storyboard（0.0.15）

- 追加承認後の実サイト単発検証で、Nアニメ`so46805846`とニコ百`/v/sm9`から起動し、HLSデコード・時間進行・コメント描画まで成功した。両サイトのnv-commentは標準XMLHttpRequestでOPTIONS／POSTともHTTP 200だったため、GM API未使用は400原因ではない。ただし両試行はAPI言語と保存設定が同じ`ja-jp`であり、0.0.16で見つかった言語不一致分岐の検証にはなっていなかった。失敗試行と再試行の承認・証跡は`docs/live-once-verification.md`を正本とする。
- Nアニメのカードとニコ百埋め込み内で、見えている起動ボタンを透明リンクが覆う状態を再現した。ボタン矩形内の実クリック／タップをcapture段階で受け取るよう修正し、モバイルの埋め込みボタンはホバーなしで44px以上を表示する。entry 12項目とaddons 11項目、透明リンクの単体回帰で確認した。
- Storyboardは会員別フラグを設定可能な値へ正規化し、実際の`access-rights/storyboard`応答で資産可否を判定する。設定OFF・動画切替・遅延応答の無効化を維持し、失敗表示のclass更新例外も修正した。オフライン固定応答にStoryboardのaccess-rights・JSON・PNGを追加した。
- 画面クリック再生・GamePad・HeatSyncの既定値をOFFへ変更し、既存保存値は保持した。設定スイートで初期値3件と、削除後の全78設定の入力・保存・再表示・復元を確認した。
- NG正規表現とフラグを`/パターン/フラグ`の1入力へ統合した。NGタグ／投稿者は一般設定のNG・フィルターへ移した。バンドラーが未使用の`new RegExp`を除去する差を検出したため、`Reflect.construct`による構文検証が実配布物にも残ること、不正2種が保存値を変えないこと、正当なpattern／flagsを両キーへ保存することを確認した。
- 広告提供者・UI倍率・コメント速度／背面・影2種の設定・処理・テストと未参照の旧設定パネルを削除した。uQueryはDOMユーティリティ公開だけへ縮小し、通常ログ・計測ログを削除した。
- `bun run lint`、`bun run format`、`bun run type-check`、0.0.15配布物ビルド、全単体428件（2,892アサーション）、`bun audit`（243パッケージ・脆弱性0件）が成功した。`bun run test:browser all --offline`は全9スイート・1,597チェック成功。証跡は`dev-assets/verification/2026-09-21T10-17-57-189Z-offline-36229754/run.json`、配布物SHA-256は`2a7791017a04cbe31f24e5c365d31d7f6a67ae68585922e2b9ad727ff6818bd7`。

## 2026-09-21：シリーズ全体のプレイリスト追加（0.0.14）

- シリーズ追加が旧`/v1/playlist/series/{id}`と直下の動画項目を前提にしていたため、現行`/v2/series/{id}`の`data.items[].video`を既存プレイリスト形式へ正規化するよう修正した。100件単位で総数まで取得し、全件の順序と再生中動画の選択位置を維持する。
- 単体テストでURL・ページ指定・frontend／languageヘッダー、3件の変換、選択位置、1回だけの取得を確認した。配布物を注入するlibraryブラウザースイートでは、動画情報のシリーズ再生アイコンを実クリックし、3動画の追加順、選択位置、実要求を確認した。
- 公開APIへの追加実測は、実サイト単発検証の再試行制約に従って行っていない。固定応答は現行APIのラッパー構造に合わせ、未登録通信を拒否するオフライン環境で検証した。
- 型検査、lint警告0、整形、0.0.14配布物ビルド、全単体427件（2,901アサーション）、依存監査が成功した。`bun run test:browser all --offline`は全9スイート・1,705チェック成功。library 102件を含み、証跡は`dev-assets/verification/2026-09-21T02-24-56-619Z-offline-cbb5648c/run.json`、配布物SHA-256は`26cd004c7fab0919c4b4f776ed5bdc59c566a736d114c082178c9dea225e1c5f`。

## 2026-09-21：nv-commentの直接XHR化（0.0.13）

- `filter-matome/local/features/src/api-info/nv-comment-api*.md`と現行`common.ts`を正本として照合し、通常取得を`POST {server}/v1/threads`、`{params,threadKey}`、`Content-Type: application/json`、`X-Client-Os-Type: others`、`X-Frontend-Id: 6`、`X-Frontend-Version: 0`へ統一した。過去ログ時だけ公式通信にある`additionals.when`を追加する。
- `https://*.nvcomment.nicovideo.jp`だけを標準XMLHttpRequestで直接送信し、Nアニメ等の外部ホストでもコメント通信をiframeブリッジへ渡さない。entryの通信監査でも4件の取得元がすべて`page:network/page:fetch`で、iframe sessionからの要求がないことを確認した。userinfo・別scheme・port・許可名を含む別ホストは直接通信対象にしない。
- 取得失敗後の3秒待機とthreadKey再取得による自動再送を削除した。`globalComments`のない応答は全threadの`commentCount`から合計を算出する。全単体426件（2,892アサーション）が成功した。
- 同一配布物SHA-256 `741161f6a214ed7a83597c9a60ce71b73a731b6bdad3c72574d34148f559dcfb`で全9ブラウザースイート・1,702チェックを確認した。一括実行`2026-09-21T01-48-01-518Z-offline-5adb9743`はentry 12・player 55・UI 97・settings 1,321・migration 12・addons 9まで成功後、検証用の生fetchが旧本文・ヘッダーのままでfunctionalityを停止した。検証契約を修正し、`2026-09-21T01-54-23-997Z-offline-f30ec273`のfunctionality 90、`2026-09-21T01-55-13-502Z-offline-f26ac8bd`のlibrary 99、`2026-09-21T01-56-08-717Z-offline-d04868d9`のguard 7が成功した。外部ホストからの直接XHR・映像・コメント描画、投稿、再取得、過去ログ、削除、ニコるを含む。実サイトは単発制約により再試行していない。

## 2026-09-21：外部サイトの起動導線とコメント取得（0.0.12）

- 同一動画IDに対する起動アイコンを1個に限定し、非表示リンクより表示中のタイトル等を優先するよう修正した。単体15件と、entryスイート12項目で同IDのサムネイル・タイトル・隠れたリンク、SPA差替え、Nアニメ相当の外部ホストからの実クリック・HLS・コメント取得を確認した。
- ニコ百の実導線は`ext.nicovideo.jp/thumb/<ID>`内のブログパーツ。親文書URL全体を`postMessage`のtargetOriginに渡していたため、検証済み親originへ正規化した。クエリ付き埋め込みからもpathnameの動画IDだけを取得する。addonsスイート9項目でニコ百referrer、送信先origin、通常／Shift操作を確認した。
- 実サイトは対象ごとに1回だけ実行した。ニコ百は検証対象を主ページと誤認、Nアニメは隠れた候補のボタンが覆われ、どちらもクリック送信前に終了し再試行していない。`www.nicovideo.jp/watch/sm9`は起動・HLS・コメント実描画まで成功し、製品コメントPOSTはHTTP 200だった。したがって`www`の一般的なコメント取得失敗は再現せず、Nアニメ修正後の実サイト成功も未確認。詳細は`docs/live-once-verification.md`。
- 成功後に採取監視の遮断要求とCDP切断が競合する問題を修正し、遮断を維持したままautoAttach解除・専用コンテキスト破棄・未完了要求回収を行ってからCDPを閉じる。修正後の外部通信なしpreflight6項目が成功した。
- 最終`bun run test:browser all --offline`は全9スイート・1,702チェック成功。entry 12、player 55、UI 97、settings 1,321（84キー）、migration 12、addons 9、functionality 90、library 99、guard 7。`dev-assets/verification/2026-09-21T00-55-40-767Z-offline-561314c5/run.json`で完了・必須ケース・配布物SHA-256 `d2cc280a0e73cd70333edab43347a44ff35be9c815e102e514194e2fb57764fe`・失敗0件を照合した。

## 2026-09-21：承認済み実操作とログイン判定修正（未リリース）

利用者が再生・公開投稿・タグ編集・マイリストの作成／追加／削除を承認し、動画と内容の選定を委任した。本人ログイン済みの専用Chromeで新着`sm46824606`を選び、各操作1回・再試行なしで実施した。実測と失敗・記録上の制約は[単発検証記録](docs/live-once-verification.md)を正本とする。

- 再生は34.534499秒の実映像と終端までの進行を確認。コメント投稿はHTTP 201とサーバーID／番号1を受信し、モデル1件・成功表示・入力消去を確認した。投稿後の再取得は未実施。
- タグ`料理`の追加はHTTP 401・`KEY_EXPIRED`で失敗。本文と既存タグを保持し、キー更新・再送はしていない。
- 非公開マイリスト作成はHTTP 200、製品の「＋M」から追加はHTTP 201。公式画面で対象動画1件を再取得確認した。個別削除ボタン後に公式画面が応答停止し、DELETE未送信のまま再操作せず終了した。
- 後片付けとして作成リストだけを直接APIで1回削除しHTTP 200を受信。削除後一覧は採取機構がpreflightを遮断したため未確認。公式UIの削除成功とは扱わない。専用Chromeを停止済み。
- ヘッダー不在の初期化でログイン済み利用者をguestに固定していた製品不具合を修正。現在の動画要求に対応するAPI viewerを優先し、一般会員判定・外枠guest表示・投稿欄を更新する。切替・close・古い応答も単体で確認する。
- 実サイトでは再読込を避けるため修正ソース由来のメソッドを既存インスタンスへ適用した。新配布物の認証UIは別途オフラインで確認した。マネージャ再登録や修正後配布物の実サイト再生を行ったとはしない。
- `bun run test:browser functionality --offline`は90項目成功。`dev-assets/verification/2026-09-20T16-18-57-544Z-offline-238124c4/run.json`に完了・失敗0件を記録。ヘッダー／server-response不在、実映像、一般会員・投稿欄・guest表示、投稿キー401の本文保持、固定APIでの回復を含む。配布物SHA-256は`509d42e94b1014b1f77813b059f35491ba7d3ddbdbab34ee0da52a464fb1f6d4`。
- 同じ配布物の`bun run test:browser library --offline`は99項目成功。`dev-assets/verification/2026-09-20T16-25-07-093Z-offline-d4264766/run.json`に完了・失敗0件を記録し、共通ログイン判定に依存するタグ・マイリスト・一覧操作の退行を確認した。
- 型検査・lint警告0・ビルド・単体426件（2,941アサーション）が成功。採取機構はローカルpreflight6項目も成功。依存変更なし。外部通信制約のため依存監査・リモートCI照会・pushはしていない。
- 採取再開時の本文連番衝突で以前の4本文が欠損した。要求・ステータスと公開操作の本文は保持し、実ファイル対応／欠損を`body-index.json`へ明記した。再取得せず、以後の採取はUUID付き本文名へ修正した。

以下の2026-09-20の記録は各時点の結果であり、当時の「公開操作未実施」「追加承認待ち」は上記の実測で一部更新されている。タグ成功・個別削除・削除後一覧・投稿再取得・他マネージャ・実機器の未検証範囲は残る。

## 2026-09-20：実サイト読み取り再生の1回限定採取

利用者は「対象操作1回、関連通信を記録、再試行は禁止」を指定し、最初の対象を実サイトでの読み取り再生とした。sm9へ1回遷移し起動アイコンを1回操作。起動導線は成功、HLSの時間進行は失敗した。許可188件・遮断29件、本文172件を`dev-assets/live-capture/live-playback-sm9-2026-09-20-1/`へ保存した。採取機構の例外0件、専用Chromeは停止済み。公開投稿・タグ・マイリスト変更は行っていない。

公式側の先行要求と本体の初回要求をURLだけで同一視し、本体のpreflightを遮断したことが直接原因。公式側の`__retry=0`付き並行要求は別URLとして通してしまったため、重複防止の完全成功とは扱わない。実サイトへの再試行はせず、採取した呼出元情報に基づく要求分離・試行番号の正規化を修正した。ローカルの先行ページ要求→本体Worker要求と503本文保存の確認は成功。修正版の実サイト再検証は追加承認待ち。詳細・環境・証跡の読み方は[単発検証記録](docs/live-once-verification.md)を参照。

修正後の型検査・lint（警告0）・整形・ビルド・単体399件（2,639アサーション）は成功し、製品配布物の差分はない。採取用経路のローカルブラウザ確認は`preflight-1789914520359`、使用済みIDの拒否は`consumed-id-check.log`。依存変更はなく、追加の外部通信を避けるため今回の依存監査・GitHub/CI状態照会は行っていない。

## 2026-09-20：承認済み機能テスト計画の実装（未リリース）

計画の承認を受け、[機能検証台帳](docs/functionality-test-matrix.md)の各フェーズを単体・結合・配布物の実操作へ接続した。以下は今回の調査・検証記録であり、公開サービスへの投稿や全マネージャの互換性を保証するものではない。

### 検証基盤と範囲

- `test:browser`はオフラインが既定。生成HLSの2画質、採取した視聴ページのタイトル行、加工済みAPI、状態付きの投稿・タグ・マイリスト応答で検証する。未登録要求を失敗にし、ページ・iframe・Workerを監査する。禁止プロキシも併用し、捕捉できない要求が外へ出ないようにする。
- Chromeは手動用9333と分離した9334を使い、ケース用BrowserContextを分ける。原因調査には追加の専用プロファイル・9335も使用した。登録・権限確認とは異なる配布物注入である。画像・JSON・保存HTMLは実行ごとのディレクトリへ残す。
- 保存値・BroadcastChannelのコンテキスト間隔離と、ページ／専用Worker／iframe／新規タブ／Service Workerからの未登録要求5件、Worker起動直後のthrow／未処理Promise拒否2件が終了時の失敗になることを実測した。guardだけは意図した7件を照合する。Service Workerエントリーのみ専用loopbackサーバーの完全一致GETで供給し、外部や別ポートへの禁止プロキシは維持する。
- `browser-test-coverage.ts`で必須親ケース・重要な子ケース・設定88キーの全入力／保存／再表示／復元を確認する。成功フラグや件数だけで成功扱いしない。欠落・重複・不正入力未確認・未復元を拒否する単体テストも追加した。
- 画面は390×844、640×480、844×390、1200×800、1280×800、1920×1080、3840×2160を確認し、DPR 2ではコメントCanvasの画素数とCSS表示寸法を照合した。ブラウザズームの全倍率や物理タッチ機器の確認とは区別する。

### 検出して修正した主な不具合

- 画質メニューに未提供の画質が並び、短時間の同一動画open抑止が画質変更のreloadも捨てていた。実際の画質候補へ合わせ、配信要求とデコード寸法まで確認する。reloadでは時刻と停止状態を保持する。
- HLSのソース切替中、古いcanplayでloadingが解除された後のシークが、遅いmetadata通知で旧位置へ戻った。最新の明示シークを保持し、close後のmetadataと古い接続・エラー・再試行が新動画へ作用しないようにした。
- 停止中のAを再読み込みしている間にBへ移ると、Aの未消費の停止指定がBへ残った。通常openでは一時指定を解除し、A応答の保留→Bの実映像→Aの受信完了→Bの再生維持を固定したブラウザケースで修正を確認した。
- フォーム・投稿API・プレビューの送信中状態と世代がずれ、切替後の新入力や再送へ干渉していた。受理ID／番号を同じプレビューと再取得結果で照合し、拒否では本文を残す。期限切れの明示拒否だけ1回更新し、受理不明を無条件再送しない。
- NG正規表現のg/y判定、古いフィルターモデルからの設定書き戻し、空・範囲外入力、ファイル選択取消、保存容量不足、部分的な設定読み込み失敗を修正した。Configの型・範囲検査とDataStorageの復元処理は分離する。
- GamePadの初回偽解放、重複切断、機器番号変更、軸保持の未接続、下ボタン長押しの逆方向を修正した。HeatSyncのOFFで自分が設定した加速を残さず、MaskedWatchの再開始でタイマーを重複させないようにした。
- プレイリストの重複・逆順後の選択位置・保存index復元、マイリストの後続ページ欠落、投稿者一覧の先頭ページだけを全件扱いする問題を修正した。全ページが揃うまでキャッシュや既存一覧を置換しない。
- タグ編集の失敗保持・権限・世代、コメント削除／ニコるの拒否を成功扱いする問題を修正した。通常マイリスト選択も関連行から接続した。
- コメント行メニューが共通`.menuButton`のCSSに巻き込まれ、高さ2pxでクリックできなかった。専用クラスへ分離した。標準dialogにも`futatsume-family`が必要だった。CSS解析の警告も、`text-align;`と`solid !000`の実在する誤記を直して解消した。
- 大百科はwatch情報だけでは既存記事にもfalseが返る例があった。公式記事APIへ照会し、404と取得失敗を区別する。関連タグの「百」表示を実画面で確認した。
- 追加した設定効果の回帰で、Storyboardの終了／無効化後の遅い応答とWorker失敗の誤成功、通常マイリスト選択画面での投稿者説明設定の無視を修正した。提供者表示もOFF・終了後の遅い応答を無効化し、実設定の再ONから再取得できるようにした。
- HeatSyncの小文字の除外語が大文字化済みタグに一致せず、短動画／除外動画への切替でも前の加速が残る問題を修正した。手動の低速・速度変更を保持する条件も実制御タイマーの単体で確認した。
- MaskedWatchは検出APIのないWorkerでも例外なく初期化し、顔／文字の対応状況と利用できない理由を設定画面へ表示する。専用コンテキストでAPI不在を固定し、設定の保持・映像進行・例外0件と、既存の固定検出結果によるマスク描画の両方を確認した。
- 元計画で指定されたニコニコ市場を、入口・空白枠・ローダー・参照を含め撤去した。

### 証跡と実環境の境界

- 最終`bun run test:browser all --offline`は全9スイート・1,815チェック成功。entry 10、player 55、UI 97、settings 1,437（88キー）、migration 12、addons 9、functionality 89、library 99、guard 7。`dev-assets/verification/2026-09-20T12-56-11-992Z-offline-de94f4f0/run.json`で完了・必須ケース・配布物ハッシュ・失敗0件を照合した。所要時間はスイート計約6分48秒。guardの意図した7件以外の例外・未知通信を許容していない。
- `bun run lint`はエラー0・警告0、`bun run format`・`bun run type-check`・ビルド・単体396件（2,615アサーション）が成功。`bun audit`は243パッケージ・脆弱性0件。依存追加・更新なし。配布物は`bun run build`で生成し、下記Firefoxと同じSHA-256を確認した。
- Chrome 153.0.8010.52の専用9334で実施。親環境に`FUTATSUME_DEV_PORT=9333`があっても9334を使い、終了後に専用stateと待受が消失した。補助検証の9335・9336とFirefox9340もテスト所有プロセスだけを停止した。
- 一括初回`final-all-1.log`はHeatSyncで失敗した。DataStorageの古い非同期通知が最新の設定値を上書きし、BaseStateの通知中の更新も消えることを再現した。通知バッチを分離し、配信時にも現在値を照合するよう修正した。修正前に失敗する単体テストと、player 55→UI 96→settings 1,357の連続実行で修正を確認した。
- 続く一括実行ではplayerの55操作後にコンテキスト破棄がタイムアウトした。操作結果とは区別して失敗終了させ、専用Chromeの停止まで確認した。オフラインのWorker監視を共有側へ一元化し、再読み込みはloadイベントと新timeOriginを待つよう修正した。修正後のplayer 55件を3回連続で成功し、各コンテキストの消失を確認した。タイムアウトの延長や起動時例外監視の解除は行っていない。
- Firefox 156の専用プロファイル・ポート9340で11操作を確認した。85件のHTTP要求はすべて登録済み応答と一致し、例外・未登録通信は0件。最終結果は`dev-assets/firefox-verification/2026-09-20T12-58-37-514Z-fead6314/`。配布物SHA-256は`d6e0655970d9698279c8a944c834be3c864b75ec1b1bbd80d4a1fb5740d0efff`。実利用プロファイルやマネージャは使用せず、終了時にテスト所有PIDの停止を確認した。
- `functionality-isolated/`は選択画質の配信要求・デコード寸法、速度0.5／1／2の実時間進行、PNGのコメント有無、実投稿経路と受理ID、遅延close、HTTP503＋成功metaを拒否して復帰する確認。`library-final-9335/`はプロフィール実クリック、タグ、マイリスト、日時、削除／ニコる、ファイル往復までの結果。
- PNG、`library-expanded/library-mylist-success.png`・`library-mylist-390.png`、設定パネル画像を目視した。外部リンクは実クリックによるwindowOpenと新規タブの初期URLを照合する。初回監視を追加し、以前のattach後再読み込みによる補完は撤去した。固定文書の表示確認であり、外部サイト本文の表示成功とはしない。
- GamePadは`navigator.getGamepads`、MaskedWatchは検出APIの境界だけを固定し、実Worker・描画・入力処理を通す。実ゲームパッドと実際の顔／文字検出は別の確認が必要。公開コメント・タグ・マイリスト変更は実行していない。
- `player-settings-all-effects/`はクリック・ダブルクリック・自動全画面のON/OFF、3本指のON/OFF・取消、提供者欄の取得・実クリック・OFFを確認した。`authentication-states/`はゲスト→ログインの文書初期化、投稿キー401で本文保持・投稿0件、回復後1要求1受理を確認した。これらは固定APIであり公開認証の成功ではない。

外部契約の根拠はfilter-matomeの2026-09-12採取済み公式watch資産と、公開GETの実測。大百科は`api.dic.nicovideo.jp/v1/articles/article/<タグ>`、投稿者一覧は`nvapi.nicovideo.jp/v1/playlist/user-uploaded/4`のpage/pageSize/totalCountを確認した。記事本文や実アカウントの認証情報はフィクスチャへ保存していない。

今回の配布物のマネージャ再登録、Violentmonkey／Greasemonkey互換、公開APIへの実投稿・タグ／マイリスト変更、実ゲームパッド、顔／文字の実検出精度は未検証。再開には専用マネージャ環境・対象機器、公開書き込みには対象と操作を限定した利用者の明示許可が必要。ブラウザズーム全倍率・物理タッチ機器・全Firefox機能の網羅も、今回の代表確認から保証しない。WindowsブラウザCIとリリース条件は接続したが、プッシュを行っていないためリモートCIは未実行。

## 2026-09-20：機能テスト計画の拡充（承認前の記録）

- `docs/plan-functionality-test.md`を既存ランナー・検証スクリプト・通信フィクスチャ・操作UI・設定定義・CIと照合し、元の4フェーズに合格条件、異常系・競合操作、オフライン基盤、実装順序、完了条件を追加した。
- 通常のブラウザ検証とBun向けオフライン差し替え、投稿フォームの境界置換と実サーバー反映を区別した。新しい実行モードとCI接続は計画であり、まだ実装していない。
- 今回は文書更新のみ。実装承認前のため、製品・テスト・配布物を変更せず、ビルド・単体・ブラウザ検証・公開サーバーへの操作は実行していない。変更した4文書のPrettier検査、Git差分の空白検査、参照先25件の存在、親ケースID52件の重複なしを確認した。

## 2026-09-20：音量バー横のコメント投稿フォーム（未リリース）

- filter-matomeの`local/features/src/video-player/ui/comment-post-form.ts`を参照し、音量バー直後へ投稿フォームを配置した。色・サイズ・位置のパレット、自由入力コマンド、75文字カウンター、Enter送信・Shift+Enter改行、入力時の一時停止、投稿不可理由の表示を既存の投稿イベント経路へ接続した。
- 送信中は重複投稿を防ぎ、本文は成功後だけ消す。失敗理由をフォームへ返し、本文・コマンドを保持して再送できる。動画切替・終了時は入力をリセットし、古い非同期結果が新しい入力やフォーカスへ干渉しない。
- `bun run test:browser ui`の93項目が成功し、製品例外0件。配布物を注入した専用headless Chrome、9334・`dev-assets/browser-tests/profile`で、実クリックによるパレット選択・リセット・Escape、実入力、Enter送信、失敗後のボタン再送、全画面、入力中3秒後の操作バー保持を確認した。既存の再生・シーク・ABリピート・設定・パネル・動画切替・終了も通過した。
- 送信の検証は専用タブの`addChat`境界を一時的に置換し、成功・失敗を制御する。フォーム→post→postChat→addChatの接続と本文・コマンドを確認し、終了時に元へ戻す。公開コメントAPIへ送信しておらず、認証・サーバー側の受理は未検証。
- 390×844、640×480、844×390、1280×800、1920×1080、3840×2160で入力・送信・パレットが画面内に収まることを確認した。通常幅は音量バー直後の同じ行、1000px以下は下段へ折り返し、パレットは操作列全体の上に開く。画像は`dev-assets/verification/comment-form-*.png`（`*-controls.png`はパレットを閉じた状態）。390px・1280pxの画像を目視確認した。
- 最初のブラウザ起動はサンドボックス内でDevTools準備がタイムアウトした。同じ専用プロファイルを昇格起動すると成功した。最初の操作検証で、フォーカス移動の途中にmicrotaskが走りパレットを閉じる問題を検出した。focusoutのrelatedTargetでフォーム内移動を判定し、移動先がない場合は次のタスクで確定するよう修正後、再検証に成功した。
- `bun run lint`はエラー0・警告0、`bun run format`、`bun run type-check`、ビルド、単体171件（1085アサーション）が成功。投稿フォームの単体11件はIME・Shift+Enter・重複・空白・75/76文字・失敗と再送・会員別パレット・投稿不可状態・動画切替競合・フォーカスと設定同期を対象とする。依存追加なし。`bun audit`は243パッケージ・脆弱性0件。
- 配布物は`bun run build`（ブラウザランナーから同じビルドを実行）で再生成した。ログは`comment-form-browser.log`・`comment-form-unit.log`、全体結果は`shell-report.json`。README・更新手順・AGENTS・CHANGELOGを更新し、CI・貢献・サポート・セキュリティ文書との整合も確認した。既存の未追跡`docs/`は変更・コミットしない。Firefox・マネージャ再登録・認証状態での実投稿は未検証。

## 2026-09-20：手動開発環境と自動テストの分離（未リリース）

- `bun run dev`を実行し、Chrome/TMの不足分の準備、ビルド、headed起動、TMへの登録・有効化までで終了することを確認した。動画ページの起動や自動テストは接続しない。手動用は9333・既存ChromeDevを使い、音声ミュートを外した。ログは`dev-assets/verification/dev-manual-setup.log`。
- 導入処理から起動マーカー確認と既存ページの再読み込みを除去し、マーカー確認は明示実行する`dev:check`に分離した。9335の隔離headlessプロファイル`dev-assets/install-only-profile`で初回登録・承認・有効化と再登録を実行した。既存の空タブへ保持用の値を置き、再登録後もURLと文書内の値が変わらないことを確認した。ログは`dev-install-fresh.log`・`dev-install-repeat.log`。
- 初回導入の検証では拡張IDの取り違えでダッシュボードが存在せず停止した。TMの識別をbackground.jsの名前から実際のmanifest名・runtime URLの照合へ変更した後、初回・再登録の両方に成功した。初回の「ユーザー スクリプトを許可する」は引き続き手動操作で、登録成功とページへの実適用を区別する。
- `bun run test:browser`は9334・`dev-assets/browser-tests/profile`・専用stateのheadless環境で実行する。継承環境へ手動用の`FUTATSUME_DEV_PORT=9333`を設定した状態でも、entry 10・player 55・ui 76・settings 266・migration 12・addons 9の計428項目に成功した。終了後に自動用のstateが消え、手動用headed Chromeが残ることを確認した。ログは`test-browser-all.log`。
- 意図的に再生検証のURLをabout:blankへ変える異常系で、非ゼロ終了・自動用ブラウザの停止・手動用ブラウザの保持を確認した。実行中の自動用ブラウザへの再起動要求も非ゼロで拒否し、保存済みPIDが変わらないことを確認した。ログは`test-browser-expected-failure.log`・`test-browser-concurrent.log`。使用中の判定をビルドより先へ移した最終の起動順序はaddonsの9項目で再確認した。
- lintエラー0・警告0、型検査、整形、ビルド、単体160件（1023アサーション）に成功。依存監査は243パッケージ・脆弱性0件。依存追加なし。製品ソースに変更はなく、再生成したdistはGit上の配布物と一致した。
- README・更新手順・AGENTS・変更履歴を更新し、CI・貢献・サポート・セキュリティ文書との整合性も確認した。既存の未追跡`docs/`は変更・コミットしない。実利用Firefox、他のスクリプトマネージャ、認証操作・実機器入力は今回の検証対象外。

## 2026-09-20：ソースファイル名のケバブケース統一（未リリース）

- ソース・テスト127件と関連JSONフィクスチャ1件、合計128ファイルを改名した。静的/動的import、`.js`指定の参照、ファイル読み込み、旧依存コメント、文書のパスも更新した。ディレクトリ構成、クラス・公開API名、配布物の購読先は継続する。
- ESLintに依存追加なしの`file-naming/kebab-case`を導入した。検証用ファイルで命名違反のエラーを確認し、正しい名前へ変えると成功することも確認してから検証用ファイルを削除した。型検査対象206ファイルの命名と672件の相対参照について、実ファイルの大文字小文字まで照合した。
- lintはエラー0・警告0。型検査・整形・ビルド・単体158件（1009アサーション）が成功。配布物は`bun run build`で再生成した。依存の追加・更新はない。
- 専用headless Chrome for Testing、ポート9339、`dev-assets/kebab-profile`で新しい配布物を注入した。`dev:verify --bundle`の55項目が成功し、起動導線、HLS時間進行、Worker、コメント描画・保存HTML/PNG、シーク、設定、プレイリスト、3画面寸法、終了・再表示を確認した。
- `dev:verify:addons`の9項目も成功。動的importで読み込むCapTubeとブログパーツを、固定HTML・通信遮断で操作した。ログは`dev-assets/verification/kebab-playback.log`と`kebab-addons.log`。今回もマネージャ登録・Firefox・認証操作・実機器入力の検証とは区別する。
- AGENTS・貢献手順・更新手順・CHANGELOGを更新し、README・CI・その他の運用文書との整合性を確認した。

## 2026-09-20：lint警告解消と名称の全面移行（未リリース）

- 既存192警告を解消し、lintはエラー0・警告0。未使用宣言をerror、実行条件を`--max-warnings 0`にした。型検査・整形・ビルド・単体158件（1009アサーション）が成功し、依存監査は243パッケージ・脆弱性0件。配布物は`bun run build`で再生成した。
- 現行コード・表示・DOM・イベント・公開名・パッケージの旧ブランドをFutatsume系へ移行した。旧グローバル別名は廃止。移行元キーは`src/config/config-migration.ts`に集約し、既定キーだけを移す。旧値保持、新値優先、壊れたJSONの除外、移行済み旧版からの更新、失敗後の再実行、設定JSONの読み込みを単体で確認した。
- 専用headless Chrome for Testing、ポート9339、`dev-assets/name-migration-profile`で配布物を注入して検証した。初回はサンドボックス内のGPU子プロセスが権限エラーで停止したため、同じ専用プロファイルを昇格起動して再開した。実利用Firefox・既存の開発Chromeは変更していない。
- `dev:verify --bundle`の55項目、`dev:verify:settings`の266項目、`dev:verify:ui`の76項目、`dev:verify:entry --bundle`の10項目が成功。再生・コメント・保存HTML/PNG・シーク・NG・設定の実入力と保存/復元・全画面・動画切替・ABリピート・検索/タグ検索/SPA遷移/戻るを確認し、製品例外0件。390×844、640×480、844×390、1280×800、1920×1080、3840×2160を各検証の対象に含めた。
- `dev:verify:migration`の12項目が成功。隔離ブラウザコンテキストへ旧設定を投入し、新イベントの各1回発火・旧window名の不在・本体/HLSの実モデル・GamePad/MylistPocket/プレイリスト/前回再生状態の保存値・旧値保持を確認した。GamePadの公開オブジェクトはプレイヤー起動時に作られるため、起動前の判定は移行キーを使う。HLSの算出済みエラー種別を通知に反映する修正も、実配布物の動画要素へ通信/デコード/未知のエラーを投入して検証した。
- `dev:verify:addons`の9項目も成功。CapTubeとブログパーツは固定HTML・外部通信遮断で検証した。全ブラウザ検証は計428項目。ログは`dev-assets/verification/migration-*.log`、レポートと画像は同ディレクトリに保存した。詳細設定とHLSの画像で新名称・レイアウトを確認した。
- 最終監査でv1移行後にリセットした設定の復活と、前回再生状態の旧キー移行漏れを検出した。v1からは名称変更した設定だけを移し、再生状態も専用境界で移すよう修正した。単体では再生状態を一度だけ復元して旧バックアップを保持することも確認し、修正後の配布物で移行検証を再実行した。
- `bun.lock`のルートnameも現行名へ統一した。Bun 1.4.0ではlockfile-only（force付きも含む）がこのメタデータを更新しなかったため、ルートnameだけを修正した。依存バージョン・解決情報は変更せず、`bun install --frozen-lockfile --ignore-scripts`に成功した。
- README・更新手順・AGENTS・CHANGELOGと運用文書を現状へ照合した。上流の実在URL・由来・過去記録、移行元データ、ブランドと無関係な全角文字処理やfrozen等は置換対象にしない。旧名に依存する外部スクリプトは利用者側でも連携名の更新が必要。
- 今回はマネージャ再登録・Firefox/Violentmonkey/Greasemonkey・認証操作・実ゲームパッド入力・検出APIは未検証。配布物注入と固定HTMLの検証を実環境の完全保証とは扱わない。プッシュ・タグ・リリース公開は行わない。

## 2026-09-20：不要ファイル整理と公開（0.0.9）

- 現行のimport・ビルド・CI・文書とGit履歴を照合し、旧バッチ・ローダー・mailmap・JSHint設定・未参照部品・旧デモ・モック・旧テスト入口の34ファイルを削除した。`sample/`はコメントアートの比較資料として保持した。
- 旧ブラウザテストを`test/unit/uquery.test.ts`へ移し、同じハンドラーの名前空間を一つ解除すると他の登録まで失われる不具合を再現して修正した。名前空間単独の解除・全解除も確認した。
- `bun install --frozen-lockfile`、型検査、整形、ビルド、単体150件（607アサーション）が成功。lintはエラー0件・既存の未使用変数等の警告192件。`bun audit`は243パッケージを検査し脆弱性0件。配布物は`bun run build`で再生成した。
- 初回の実配布物検証では既定のminifyがWorker内で`ReferenceError: e/t is not defined`を起こし、HLS再生で停止した。`rolldownOptions.output.minify`を名前変更・構造変換なしの空白圧縮へ変更すると、Worker例外なしで再生と保存まで成功した。設定は[Rolldownのminifyオプション](https://rolldown.rs/reference/OutputOptions.minify)と導入版の型定義で確認した。
- 専用Chrome for Testingのヘッドレスプロファイル`dev-assets/cleanup-profile`、ポート9338で`FUTATSUME_DEV_PORT=9338`を指定し、`bun run dev:verify --bundle`の55項目が成功。実導線からの起動、HLS時間進行、コメント描画・保存、シーク、設定、プレイリスト、3画面寸法、終了と再表示を確認した。
- `bun run dev:verify:addons`の9項目も成功。CapTubeの映像生成・速度・画像保存とブログパーツの操作は固定HTML・外部通信遮断で確認した。初回の圧縮版ではCapTubeの保存導線も失敗し、設定変更後は通過した。
- ログは`dev-assets/verification/cleanup-*.log`、本体レポートと画像は同じディレクトリの`report.json`・`player.png`・`viewport-*.png`。配布物注入の検証であり、今回のマネージャ再登録・Firefox・認証操作・実機器入力は未検証。既存の機能別制約は下記を引き継ぐ。

## 2026-09-20：設定前メニューの整理（0.0.8）

設定を開く前の左サイドバーを「設定」「画質」「GitHub」「その他操作」に集約した。詳細設定・HLS・MaskedWatch・GamePad・HeatSyncは設定画面内のタブから開く。削除した入口の有効化監視・click分岐・未使用文言も除去した。

- `dev:verify:ui`の76項目に成功し、4項目への集約、その他操作の開閉、設定→各設定タブの実クリックを確認した。設定パネル専用の検証スクリプトも同じ入口を通るよう更新した。
- 単体144件、type-check・format・build成功、lint error 0（198警告）。配布物は`bun run build`で再生成した。README・変更履歴・AGENTSを更新し、更新手順とその他の運用文書も照合した。
- 専用headless Chrome（ポート9338、`dev-assets/menu-profile`）で配布物を注入し、画像を`dev-assets/verification/shell-1280-settings.png`へ保存。実利用Firefoxには変更を加えていない。Firefoxとマネージャ再登録は未検証。プッシュ・タグ・リリース公開は行っていない。

## 2026-09-20：固定サイズと設定サイドバー（0.0.7）

アコーディオンを廃止し、960×720pxを基本にした設定画面と左サイドバーへ変更した。一般設定のプレイヤー・コメント／フォント・NG／フィルター・入出力を同じDOMのまま切り替え、詳細設定・HLS・MaskedWatch・GamePad・HeatSyncにも直接移動できる。画面が狭いときだけ外枠を縮め、本文とサイドバーを独立してスクロールする。背景ブラーと背景・Escape・×による終了は引き継ぐ。

- `dev:verify:settings`は209項目成功、製品例外0件。デスクトップと390px幅で9カテゴリを往復し、タブごとの外枠の位置・幅・高さの一致、一般設定の表示区画が一つであること、上下キー操作を確認した。6種類の設定内にdetailsがないことも確認する。
- 既存の`dev:verify:ui`も69項目に成功し、再生・シーク・コメント切替・ABリピート・設定導線・前後の動画切替を確認した。
- 従来の6設定の開閉・保存・再表示・復元・全画面・4種類の画面寸法の検証を継続した。画像は`dev-assets/verification/settings-tabs-*.png`および`settings-*.png`、結果は`settings-report.json`。
- 一般設定の入力DOMと値をタブ切替で保持するケースを追加し、単体144件に成功。型検査・整形・ビルド成功、lint error 0（198警告）、依存監査で脆弱性0件。
- 設定書き出しのclickが外側へ届かない経路を見つけ、form内でコマンドを処理するよう修正した。実ボタン操作でダウンロードを捕捉し、生成JSONと現在の設定が一致することを確認した。実ファイルのダウンロード・設定ファイルの読み込みによる上書きは行っていない。
- Chrome for Testingの専用headlessプロファイル`dev-assets/settings-tabs-profile`、ポート9337で配布物を注入して確認した。初回の公開ページ接続はTLSエラーで停止したが、接続を確認し再試行後に実ページで検証を完了した。実利用Firefox・開発ブラウザのプロファイルは変更しない。
- 依存追加なし。README・更新手順・AGENTS・変更履歴を更新し、その他の運用文書との整合も確認した。配布物は`bun run build`で再生成する。Firefox/Violentmonkey/Greasemonkeyとマネージャ再登録は未検証。プッシュ・タグ・リリース公開は実施していない。

## 2026-09-20：設定パネルの共通化（0.0.6）

一般設定・詳細設定・HLS・MaskedWatch・GamePad・HeatSyncを、共有の`SettingsDialog`とテーマへ接続した。見出し・右上の閉じるボタン・配色・入力欄・余白をそろえ、標準dialogの背景ぼかし、背景クリック、Escapeへ統一した。保存処理は各機能に保持し、HLSの保存ボタンも残す。

- 共通設定の実操作147項目、既存UIの69項目、再生・コメント・保存の55項目、単体142件に成功。type-check・format・build成功、lint error 0（未使用引数等198警告）、依存監査で脆弱性0件。共通設定の製品例外は0件。
- `bun run dev:verify:settings`で6種類すべての背景・Escape・閉じるボタン、パネル内クリック、設定変更・保存・再表示・復元、全画面を維持した開閉を確認する。390×844・844×390・1280×800・1920×1080の画像と寸法を確認し、スクロール可能な本文と常に表示される見出しを分けた。
- HLSの入力部品の固定幅で狭幅時に横スクロールが発生したため、各Shadow DOMにも共通の入力テーマを適用した。スライダーの値はoutputへ表示し、初期値0も明示的に反映する。
- 一般設定の自動再生は視聴ページで`:ginza`キーへ保存される。検証は実際の解決後キーと期待値を比較し、nullを保存成功にしないよう修正した。
- 既存の再生検証で、55項目終了後に監視用のWorker購読が完了する前にdetachし、`No session with given id`になる競合を検出した。終了時は新しい購読を止め、発行済み購読の完了後にdetachする。プロトコルエラーや製品例外の検出は維持する。
- 単体では背景クリック、内側の操作、内外をまたぐドラッグ、キャンセル、Escape後の再表示、設定間の切替を確認する。native dialogの背景クリックと全画面での表示は実ブラウザで確認する。
- 実行環境は専用Chrome for Testingのheadless、ポート9336、`dev-assets/settings-profile`。生成した配布物を新規タブへ注入し、実利用Firefoxや既存の開発Chromeは変更しない。結果は`dev-assets/verification/settings-report.json`、画像は`settings-*.png`。
- 依存追加なし。配布物は`bun run build`で再生成し、README・更新手順・変更履歴・AGENTSを更新した。マネージャ再登録・Firefox/Violentmonkey/Greasemonkey、実ゲームパッド入力、顔・文字検出APIは未検証。投稿・公開設定変更、プッシュ・タグ・リリース公開は実施していない。

## 2026-09-20：スケッチに基づくUI改修（0.0.5）

利用者が提示した2枚のスケッチを基準に、ブラウザ内全体の動画・コメント、上部のメタデータ、中央の前／再生・停止／次、下部の操作とヒートマップ付きシークバー、左設定メニュー、右の4タブを実装した。左右パネルの背景はぼかし、背景クリック・Escapeで閉じる。操作UIは未操作3秒で隠し、入力・ドラッグ・パネル操作中は保持する。既存の詳細、関連動画、コメント、プレイリスト、タグ編集のモデルと処理を再利用し、新しい依存は追加していない。

### 実操作と画面確認

- lintはerror 0（既存警告202件）、format・type-check・build成功。単体137件成功、依存監査で脆弱性0件。新UIの実操作検証は69項目成功、製品例外0件。既存の`dev:verify --bundle`も55項目成功し、コメント描画・NG・保存HTML・PNG・再生復帰を再確認した。
- `bun run dev:verify:ui`は専用のChrome for Testing（headless、ポート9335、`dev-assets/ui-shell-profile`）へビルド済み配布物を注入して検証する。実利用Firefoxや操作中の開発Chromeのプロファイルは変更していない。
- 公開動画sm9の起動アイコン、再生・停止、3秒非表示と再表示、シークバー、速度、音量、ミュート、通常リピート、AB指定・解除、コメント表示、左右パネル、タグ編集モードの開閉、4タブ、全画面への移行・復帰を実入力で確認する。プレイリストへsm2057168を加え、中央の前後ボタンで切替・再生・AB解除を確認する。
- 一般設定は実際のチェックボックス操作とlocalStorage保存・復元・閉じるボタンを確認する。詳細設定とHLS・MaskedWatch・GamePad・HeatSyncも新しい左メニューから開く。実ゲームパッド入力や検出APIの動作保証とは区別する。
- 390×844、640×480、1920×1080、844×390、3840×2160で画面内の寸法と操作を検証し、画像を確認する。入力欄の確認だけは専用タブ内でゲスト向け非表示クラスを一時的に外して行い、認証状態は変えない。コメント本文・コマンド・送信ボタンの画面内配置と、入力補助が下部操作へ重ならないことを確認する。コメントやタグ変更の送信は行っていない。
- 結果は`dev-assets/verification/shell-report.json`、画像は`dev-assets/verification/shell-*.png`。配布物の再生成は`bun run build`。再実行時は`FUTATSUME_DEV_PORT`を専用ブラウザのポートへ設定する。

### 検証中に修正した不具合と制約

- 一般設定はPromiseをlitへ直接渡しており、開いても`[object Promise]`のみを表示していた。解決を待って描画し、内容の実操作まで検証するよう変更した。以前の「本体設定を開く／閉じる」の状態確認だけでは検出できなかった。
- 詳細設定のz-indexがプレイヤーより小さく、body直下では背後に隠れていた。表示中のプレイヤー内へ配置し、画面上の閉じるボタンまで操作できるようにした。
- 動画・コメント一覧の隔離iframeへ配色を反映し、仮想スクロールの固定行高は維持した。いいね数は保存・復元まで保持し、取得されていない値はゼロとせず「—」で表示する。
- 0.0.5のマネージャ再登録・更新適用、Firefox/Violentmonkey/Greasemonkey、ログイン状態での実投稿・タグ変更は未検証。今回のブラウザ検証は配布物注入であり、登録検証の代わりにはしない。以前からの機能別制約は以下の記録を引き継ぐ。
- README、更新手順、AGENTS、変更履歴とその他の運用文書を確認した。プッシュ・タグ・リリース公開は実施していない。

## 2026-09-20：コメントエンジン移行（0.0.4）

npmの`comment-overlay@4.1.6`を配布物へ同梱し、旧CSS描画・計測iframe・配置Workerを除去した。NicoCommentの解析、NG、置換、投稿者命令、一覧は保持する。追加した依存は1件で実行時の推移依存はない。旧エンジン継続では新パッケージへ描画を移す目的を満たせないため、旧計測・配置の再利用ではなく公開APIへ接続した。

採用調査（2026-09-20）：[公式リポジトリ](https://github.com/roflsunriz/comment-overlay)と[npmメタデータ](https://registry.npmjs.org/comment-overlay)で配布元を照合。4.1.6は2026-08-20公開、リポジトリの最終更新も同日、open issue/PRは0件、starは0、直近月のnpmダウンロードは298件。利用実績は小さいが、利用者の指定、直近の更新、MITライセンス、TypeScript型の提供を確認して採用した。公開d.tsの未解決aliasはパッケージ内の実ファイルへ解決し、型の代用はしていない。GitHub既定ブランチの説明だけでnpm実装を推測しない。

### 自動・実ブラウザ検証

- lint：error 0（既存の未使用宣言等202警告）。format・type-check・build成功。単体131件成功、依存監査で脆弱性0件。
- Chrome for Testingの別プロファイル`dev-assets/comment-overlay-profile`、headless、ポート9334で、生成した配布物を文書生成時に注入して実動画を再生した。操作中の9333のChromeと実利用Firefoxは変更していない。
- `scripts/dev-verify.ts --bundle`でsm9とsm2057168を確認。新エンジンの画素、動画より前面の表示、NG追加・解除、投稿プレビューと取り消し、停止・再表示、再生速度、透明度、フォント倍率、シーク、投稿者の`@15`、全画面、PNG生成、閉じた後の解放を検証する。
- 640×480・390×844・1920×1080でコメントCanvasが動画の実際の比率と表示幅に一致することを測定し、画像を目視確認した。画像は`dev-assets/verification/comments-*.png`。
- 保存HTMLはHTTP/HTTPSを遮断した別タブで描画・再生・停止・シークを実行した。PNGのダウンロードクリックは捕捉し、利用者のダウンロード先へ書き込まない。プレビュー追加はローカルのデータモデルだけで、公開サーバーへコメントを投稿していない。
- 最終の機能検証は55項目。レポートは`dev-assets/verification/report.json`、保存HTMLは`comment-export.html`。URL変更時は同じファイルを更新する。

再実行（初回はChrome for Testingを`bun run dev:setup`で準備）：

```powershell
$profile = Join-Path $PWD 'dev-assets/comment-overlay-profile'
Start-Process -FilePath (Join-Path $PWD 'dev-assets/chrome-win64/chrome.exe') -WindowStyle Hidden -ArgumentList @('--headless=new', '--disable-gpu', '--remote-debugging-port=9334', "--user-data-dir=$profile", '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank')
$env:FUTATSUME_DEV_PORT = '9334'
bun run dev:verify --bundle
bun run dev:verify --bundle --url https://www.nicovideo.jp/watch/sm2057168
Remove-Item Env:FUTATSUME_DEV_PORT
```

### 調査で修正した点・制約

- VideoPlayerの比率通知はheight/widthであり、width/heightと取り違えるとコメントが画面中央の細い領域へ切り取られる。既存の重なり順・親の全画面サイズと分離した内側の描画面で修正した。
- `_live`とレイヤー透明度の二重適用を防ぎ、フォント・影・逆方向・投稿者秒数の表示補助を保存HTMLと共有した。通常配置・文字計測・衝突判定はnpmへ委譲する。
- 空のフィルター結果が元配列と同じ実体になり、投稿プレビューを2回追加していた。コピーを保持し、不在コメントの削除で末尾を消さないよう修正した。
- `NicoVideoPlayer.setPlaybackRate`が存在しないコメントプレイヤーのメソッドを呼んでいたため、プロパティと時計イベントへ接続した。
- 閉じた後の遅延NG通知でCanvasが再生成されないようにした。検証スクリプト自身もWorker購読要求の完了を待って接続を閉じる。
- 今回の実動画検証は配布物注入であり、0.0.4のTampermonkey再登録・マネージャ権限確認は実施していない。以前のマネージャ実測記録は以下に残す。Firefox/Violentmonkey/Greasemonkey、YouTube連携の実動画、ログインした公開コメント投稿は未検証。
- 新エンジンの配置規則と影の見え方は旧CSSエンジンと異なる。Flashスロット切替は廃止したが、保存済みキーは削除しない。公開npm版の横流れコメントは表示基準より2秒前から進入を準備し、終端3秒前への丸めとは区別してテストしている。
- README、AGENTS、更新手順、変更履歴、貢献・サポート・セキュリティ・行動規範を照合した。ビルドは`bun run build`で配布物とMIT表示を再生成する。プッシュ・タグ・リリース公開は未実施。

## 2026-09-20：0.0.3のアイコン配置

利用者の指定に従い、視聴ページの起動ボタンをタイトル・いいね・投稿者・タグに囲まれる情報行へ移した。検索結果も二つの四角形のアイコンのみとし、右下のポップアップを削除した。非表示の版・状態マーカーとアクセシブルなボタン説明は保持する。

実機の導線検証は10項目。文字がないこと、SVGがあること、読み上げラベル、視聴用アイコンの親にタイトルがあり隣に投稿者情報があること、body内にポップアップがないことを確認する。検索・視聴からの実クリック再生、ページ内遷移と戻った後の再生も確認する。1920px/1280pxの画像で位置を確認し、390pxでもアイコンのヒットテストを確認した。画像はdev-assets/verification/entry-watch.png、entry-search.png、icon-watch-1280.png、icon-watch-390.png。

## 2026-09-20：利用者からの「入口がない」報告（0.0.2の記録）

前回の35項目は視聴URLを直接開く経路を中心に検証し、入口の存在確認とDOMのclick()を使っていた。検索→視聴のSPA遷移、初めて使う人に入口が見えること、導入前から開いていたタブへの適用を確認していなかった。前回の結果を利用者の画面での動作保証として扱ったのは不十分だった。

利用者がbun run devで開いていたタグ検索ページでは、本体グローバルも起動マーカーもないことを実測。同じChromeの新規視聴ページでは実行され、元のタブも再読み込みで回復した。さらに、検索ページに固定の入口がないことと、検索→視聴へページ内遷移してもwatch-entryが再実行されない実装上の欠落を確認した。

0.0.2では起動中・準備完了・失敗を示すパネルを初期化の早い段階で作成し、検索結果へ明示的なボタンを追加した。起動操作は表示・寸法・ヒットテストを通った箇所へマウス入力を送る方式へ変更した。戻った検索ページが開いたままのプレイヤーに覆われる問題も修正した。

追加検証：

- 単体：初期化失敗表示、リンク差替え・重複防止、検索/視聴の履歴遷移、他ホスト拒否、戻る際のURL/state保持。
- 実機：bun run devのマネージャ導入と版確認、検索結果から再生、タグ検索から標準動画リンクでSPA遷移、視聴ページの入口から再生、戻った後に再度再生。scripts/dev-verify-entry.ts、結果はdev-assets/verification/entry-report.json、画像はentry-search.pngとentry-watch.png。
- 追加した導線の8項目と、以前の視聴ページ35項目を継続実行する。前回から引き継いだ未検証事項を以下に残す。

最終確認：`bun run dev` をそのまま実行し、導入・ページ適用確認・導線8項目・再生等35項目が連続して成功した。単体テスト125件、型検査・整形・ビルド成功、lint error 0件。

## 2026-09-19の確認結果（旧版の記録）

TypeScriptの拡張子変換だけでは起動できていませんでした。旧連結ビルドの例外を実ページで再現して修正し、Bunで実行するVite＋vite-plugin-monkeyへ移行しました。通常のimport依存から単一のdist/FutatsumeWatch.user.jsを生成します。Bun.buildへの移行ではなく、Vite内部はRolldownです。

### 自動検査

```powershell
bun run lint
bun run format
bun run type-check
bun run build
bun run test
bun audit
```

- TypeScript: strict、allowJs:false、allowUmdGlobalAccess:false。設定ファイルeslint.config.mjsと生成物を除き、製品・テスト・ビルドスクリプトはTypeScript。
- ビルド: 配布物1件、ヘッダーの版、classic script構文、外部@requireの不在を検査する。
- 単体テスト: 旧設定の移行・既存値の優先・破損値、空DOM配列、現行Domand HLSの画質選択とセッション作成を確認する。
- 依存監査: 旧Babel・webpack・mochaを除去し、jsdomを更新。bun auditで脆弱性0件。
- CI: .github/workflows/ci.ymlに同じ品質確認と生成物の一致検査を追加。リモートへプッシュしていないためGitHub Actions自体は未実行。

### 実際の配布物のブラウザ検証

環境はWindows、Bun 1.4.0、Chrome for Testing 153.0.8010.52、Tampermonkey 5.5.0。専用ChromeDevプロファイル、headless、raw CDPを使用。実利用Firefoxのプロファイルは操作していない。

```powershell
bun run build
bun scripts/dev-browser.ts start --headless
bun run dev:install
bun run dev:verify
bun run dev:verify -- --url https://www.nicovideo.jp/watch/sm2057168
bun run dev:verify:addons
```

実ページのsm9と、ページ上の実在リンクから選んだsm2057168で、それぞれ35項目を確認した。製品例外・Worker例外は0件。主な判定は以下。

| 対象         | 確認した挙動                                                                          |
| ------------ | ------------------------------------------------------------------------------------- |
| 起動         | TMによる実配布物の実行、ready、旧名との同一性、プレイヤー生成、動画ページの再生ボタン |
| HLS          | 動画の時間進行、readyState、メディアエラーの不在、一時停止、30秒へのシーク、再生復帰  |
| コメント     | 実サーバーから取得したコメントの解析、画面上の描画、非表示と再表示                    |
| 音声         | ミュートと復帰                                                                        |
| 設定         | 本体設定の開閉、詳細設定の変更、localStorage保存、元の値への復元、閉じる操作          |
| 追加設定     | HLS、GamePad、HeatSync、MaskedWatchの設定画面を開閉                                   |
| プレイリスト | 有効化と状態復元                                                                      |
| 表示         | 640×480、390×844、1920×1080でプレイヤーと動画領域が画面内に収まること（画像でも確認） |
| 復帰         | プレイヤーを閉じる、再生ボタンへ戻る、再度再生する                                    |

scripts/dev-verify.tsの結果はdev-assets/verification/report.json、画面はplayer.pngに保存する。成果物はGit管理外。URLを変えると同じファイルを更新する。

### 別ページの機能

scripts/dev-verify-addons.tsは隔離コンテキストで外部通信を遮断し、固定HTMLとブラウザでエンコードしたWebM映像を使う。実サイトでの確認と同一視しない。

- CapTube: 起動、映像描画、低速化・速度復帰、入力欄でのショートカット抑止、PNG生成・プレビュー・ダウンロード導線を確認。保存リンクのクリックをテスト内で捕捉し、利用者のダウンロードフォルダへ書き込まない。
- ブログパーツ: ボタン生成、通常クリックのopen、Shiftクリックのsendと動画IDを確認。親宛てメッセージの内容を捕捉する。
- 合計9項目。記録はdev-assets/verification/addons.json。

### 修正の根拠

- 旧_templateのconst consoleに連結されたutilが再代入し、TMでAssignment to constant variableを再現した。
- uQueryのArray.fromが引数なしの配列サブクラスを作ると、undefinedのSymbol.toStringTag参照で停止した。空生成とnullish判定を修正しテスト化した。
- ES2022のクラスフィールド生成が親の初期化済み_viewを消していた。useDefineForClassFields:falseで従来の生成規則を維持する。
- 未接続だったConfig・共有イベント・デバッグ情報を実モジュールへ接続し、ホストページのlodash/jQueryを上書きしない構成にした。
- 終了したDMC分岐が現行Domand HLSの選択を複雑にしていたため、旧配信方式の設定・モデル・Worker・テストを削除し、現行経路へ一本化した。
- バンドルで匿名化されたStoryboardクラスを文字列だけでWorkerへ渡すとSyntaxErrorになる。factoryにEmitterを渡して生成する形へ修正し、Worker例外の収集を追加した。
- HLS先読みの未定義stats/context参照とバッファ長を修正した。配布HLSは固定したnpm依存を同梱する。
- TMのチェックボックスは行選択であり有効化ではなかった。.enablerの実状態を確認する。旧verifyはグローバルの存在だけで合格したが、現在は実操作で判定する。
- CapTubeは作者DOM不在で停止し、埋め込みサムネイルでPromiseを返していた。入力欄のキー横取りも含め修正した。

生成物の再ビルドでSHA-256が一致することも確認した。lintはerror 0件（既存の未使用宣言等のwarnは残る）、format・type-check・build・testは成功。

### 旧配信方式の削除（2026-09-21）

- `bun run lint`、`bun run format`、`bun run type-check`、`bun run build`、`bun run test`（411件）に合格した。
- `bun run test:browser settings`で削除後の84設定について、表示・保存・再表示・復元と複数画面寸法を確認した。
- `bun run test:browser player`でDomand HLSの時間進行、画質設定、Worker、コメント、再読み込みを含む55項目に合格した。公開サイトへの通信は行っていない。

### CIの短命Worker終了競合（2026-09-21）

- GitHub ActionsのWindowsブラウザ検証で、製品の55項目合格後に終了済みWorkerへの購読要求が`No session with given id`となり、releaseジョブがスキップされた。
- 子セッションの消滅時だけ未完了の購読要求を正常終了させる。ほかのCDPエラーを同じ扱いにしないことを`test/unit/offline-site.test.ts`で固定する。
- Windows runnerの英語ロケールでは`datetime-local`が月→日→年・12時間表示になる。実キー入力順をブラウザのロケールから構成し、日本語24時間表示と英語12時間表示の並びを`test/unit/library-date-input.test.ts`で確認する。
- ページ終了時の`Fetch.fulfillRequest/failRequest: Invalid InterceptionId`は、監査のclose開始後だけ要求消滅として回収する。別のFetchエラーを失敗に保つ正負例を`offline-site.test.ts`で確認する。

## 未確認・制約と再開条件

| 対象                 | 確認できない理由・次に必要な検証                                                                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 認証操作             | 検証プロファイルのmylists APIは401 UNAUTHORIZED。ログイン済みの分離プロファイルで、マイリスト・あとで見る・コメント投稿・いいね等を別途検証する。投稿や削除を勝手に実行しない                       |
| MylistFilter         | 同梱・ページ条件による起動経路はあるが、旧MylistHelperと旧DOMへの依存が残る。認証済みの現行マイリストページを採取し、現在のデータと操作導線に合わせる必要がある。現行ページで動作確認済みとはしない |
| MylistPocket         | 初期化、連携、実動画情報の取得と表示・閉じる操作を確認。NG/Fav・マイリスト操作を含む全操作の網羅検証は未実施                                                                                        |
| ゲームパッド         | 設定画面と初期化を確認。実測接続数0のため実機入力・切断復帰は未確認                                                                                                                                 |
| MaskedWatch          | 設定画面は確認。検証ChromeでFaceDetector/TextDetectorはundefinedのため顔・文字検出自体は未確認。Firefoxを含めた代替検出方式の評価が必要                                                             |
| その他の詳細操作     | HLSキャッシュの全設定組合せ、投稿者コメントの全命令、YouTube実ページの全世代のDOM等は網羅していない                                                                                                 |
| ブラウザ・マネージャ | Firefox/Violentmonkey/Greasemonkeyは未検証。実利用プロファイルには触れていない                                                                                                                      |

全機能の完了宣言はしない。最低条件の「初期化から実再生まで動く配布物」と、それを固定する再現可能な検証を達成した段階である。

## フィクスチャと通信

test/fixtures/cdp/scenes/watch-sm9-cdp.jsonは以前採取した実ページのcurated記録。HTML・API・コメント・プレイリストを保持し、映像セグメント・広告・環境依存ホスト・署名は除去する。POSTメソッドとJSON妥当性を維持する。実環境にはNicoCache系プロキシや別スクリプトが混在するため、第三者の広告通信エラーと製品例外を分けて判定する。

## 採用したビルド依存

[Vite公式](https://vite.dev/guide/)と[vite-plugin-monkey公式](https://github.com/lisonge/vite-plugin-monkey)の構成に従う。npmメタデータでvite-plugin-monkey 8.1.1のpeerがVite 8、2026-08-30更新であることを確認して採用した。旧ビルダーをプラグインで包む案では連結スコープ問題が残るため、通常のモジュール依存へ移した。lockfileと全検証を更新し、実際のコード・Worker・マネージャ実行で互換性を判定した。

## Dependabot 自動処理（2026-09-23）

詳細は [findings.md](findings.md#verification-1) に移しました。

## 2026-10-05: GitHub受付・READMEの整備（公開前）

- 比較元: `6f0fc129673b23a412b8efa37d59f87adc7d8e2a`（`main`）。
- 受付フォーム 6 件のYAML構造、重複キー・ID、入力型、選択肢、予約ファイル名を一括検査し、エラー0件。
- 既存の固有質問・入力例・必須条件を原文と照合。READMEのリンク・画像・コマンド・条件を確認し、裏付けがある誤記だけを訂正した。
- 既存のCI、Dependabot、labeler、ライセンスのファイル内容は比較元から変更していない。
- 製品のビルド・インストール・実機操作、GitHub上のフォーム表示、公開後CIは今回の静的検証に含めない。公開後に実際の受付表示と必要ラベルの適用を確認する。
- 公開前に確認する不足ラベル: `build`, `ci`, `test`。既存ラベルの削除・上書きはしない。

## 2026-10-16: findings.mdへの知見分離

- 目的: 共通指針に合わせ、AGENTSの行動指示と利用者向けREADMEから、開発内部の実現手段・例外の条件・再利用する調査知見をfindings.mdへ分離した。移動した本文の条件・確認日・未検証の留保を保持した。
- 元文書との本文照合、Markdownの相対リンク・見出しアンカーの検査、git diff --checkを実施し、新たなリンク不整合と空白エラーは0件。AGENTSの一般的な指示は内容を保って再編し、findings全文必読・禁止と承認条件を確認した。
- GitHubの既存Dependabot警告を読み取り、Open PRも確認した（作業開始時Open PR 0件、Open警告 0件）。GitHubの警告なしを全依存の安全保証や実機動作の検証とは扱わない。
- ローカルの依存監査は既知の脆弱性0件で通過した。outdatedによる更新候補も読み取り確認し、TypeScript解析器の非互換制約と無関係な版更新を区別した。
- 既存の「プッシュごとに版更新・配布物を再生成」の義務に従い0.0.32へ更新した。機能ロジックは変えず、src/app/version.ts、package.json、READMEと生成時descriptionを同期し、bun run buildからdistを再生成した。frozen-lockfile導入、lint、format、type-check、build、単体テスト、bun auditが通過。単体テスト432件が通過し、bun run test:browser all --offlineの全スイートとbun run docs:screenshots --offlineも成功した。生成配布物は版・descriptionと、その変更で派生するSystem.registerの内部モジュールIDを正規化した比較で前版と一致した（モジュール数も同一）。実サイトの撮影・投稿・認証操作は追加実施していない。

## 2026-10-20: Dependabot 月末一括処理

- `.github/dependabot.yml` は毎月28日00:00、`.github/workflows/dependabot-automation.yml` は同日18:00（いずれも `Asia/Tokyo`）に設定した。呼び出し先は検証済み共通 workflow の固定 SHA とし、現在の head SHA、Dependabot の資格状態、全 PR チェック成功を merge 前に再確認する。
- YAML 構文、変更差分、空白エラーをローカルで検査した。実際の月末 schedule と Dependabot PR の merge 経路は、次回の毎月28日実行で確認する。
