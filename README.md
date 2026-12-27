# DINO RUNNER

**[ブラウザで遊ぶ / Play now](https://kouchan0314.github.io/DINO-RUNNER/)**

日本語・英語対応のランゲームです。スマホやPCで5種類のゲームモードを楽しめます。端末内の記録はオフラインでも確認できます。

This game was created based on (or, in other words, copied from) the Google Chrome dinosaur game.
Coding: ChatGPT

これはGoogle Chromeの恐竜のゲームを参考(いわゆるパクリ)して作ったゲームです。
コーディング:ChatGPT

## 遊び方

配布ファイルの `DINO-RUNNER-PLUS.html` は1ファイルで動きます。リポジトリでは `index.html`、`game.js`、`style.css` を同じフォルダーに置いて開いてください。保存データはブラウザとページの場所ごとに分かれます。

右上の「☰ メニュー」からモードと難易度を選ぶと開始します。ホーム画面の「スタート」からも遊べます。ジャンプは Space または ↑、しゃがむ操作は ↓ または Shift の長押し、一時停止と再開は Esc です。画面下の操作ボタンも使えます。言語とマスター音量のオン・オフはゲーム画面内の「設定」、BGM・天候・ゴーストは右上の「☰ メニュー」内の「設定」で変更できます。

- クラシックでは1ミスで終了します。サバイバルはライフ3つです。
- タイムアタックは60秒で、衝突すると15点減点されます。
- 練習では5ステージから選べます。一時停止してホームに戻るまで続き、スコア登録やコイン報酬はありません。
- ボス逃走では巨大恐竜との距離がゼロになると終了します。
- ◆ で5秒間無敵、U で8秒間コインを吸い寄せ、×2 で8秒間スコアの増加速度が倍になります。
- 「記録」のデイリーミッションは端末の午前0時に更新され、達成時に10コインずつ加算されます。100点達成で限定スキンが解放されます。
- ゴーストは同じモード・難易度のベスト走行の動きを0.1秒単位で最大1時間分記録します。障害物の配置は走行ごとに変わります。

## Firebase による共有ランキング

GitHub Pages 版の「☰ メニュー」→「順位」から利用します。設定前はローカル順位だけを表示します。単体HTML版はオフライン専用です。

### DINO RUNNER 専用の Firebase プロジェクトでの初期設定

1. [プロジェクト設定](https://console.firebase.google.com/project/dino-runner-30427/settings/general) でウェブアプリ（`</>`）を登録します。Firebase Hosting は不要です。
2. [Authentication](https://console.firebase.google.com/project/dino-runner-30427/authentication/providers) のログイン方法で「匿名」を有効にします。必要に応じて「設定」の承認済みドメインに `kouchan0314.github.io` を追加します。
3. [Cloud Firestore](https://console.firebase.google.com/project/dino-runner-30427/firestore) で Standard エディションの `(default)` データベースを本番モードで作成します。
4. [firestore.rules](firestore.rules) の全文を [Firestore のルール画面](https://console.firebase.google.com/project/dino-runner-30427/firestore/databases/-default-/rules) に貼り付けて「公開」します。他アプリと共有するデータベースの既存ルールは上書きしないでください。
5. [firebase-config.json](firebase-config.json) にウェブアプリの公開用 `firebaseConfig` から `projectId`、`appId`、`apiKey` の3項目を設定します。ファイルは一般公開されます。サービスアカウントのJSON、秘密鍵、管理用トークンは入れないでください。
6. Pages の反映後にゲームをリロードします。ゲームを完走し、順位画面でスコア送信を選び、別端末でも同じモードと難易度の順位に反映されるか確認してください。

### 公開範囲

順位は最大10件ずつ読み取れます。送信を選んだときだけ匿名認証し、モード・難易度ごとに自己ベスト1件を保存します。Firebase 匿名UIDは公開ドキュメントIDに使われ、画面には短縮IDが表示されます。ブラウザのデータを削除すると別IDになります。練習は対象外です。

専用ルールは本人のスコアの作成・更新だけを許可し、練習・不正な範囲・低いスコアへの更新を拒否します。プレイ内容自体はサーバーで検証しないため、チート対策や利用回数制限は別途必要です。Firebase の利用枠を確認してください。

## ローカルサーバーによる共有ランキング

localhost または 127.0.0.1 では、Firebase の設定にかかわらずローカルサーバーを使用します。

Node.js 24 以降で、このフォルダーから次を実行します。追加のパッケージは不要です。

```sh
node server.mjs
```

ブラウザのアドレス欄に `http://127.0.0.1:3100/` を入力します。終了後に「☰ メニュー」→「順位」で送信を選ぶと、直近のスコア、モード、難易度が同じサーバーに送信されます。送信ごとに表示用IDが付き、各部門で上位100件を保存し、10件を表示します。単体HTMLでは端末内の順位のみ利用できます。

標準では自分のPC内だけで待ち受けます。環境変数 HOST、PORT、DINO_DB で待ち受け先とSQLiteの保存先を変更できます。別端末と共有するには同じサーバーに接続してください。インターネット公開は含まれません。記録は自己申告方式で、サーバーは入力の形式・範囲を検査します。公式競技用の不正検出機能はありません。公開運用時はHTTPS、アクセス制御、永続ストレージなどを別途用意してください。

## 開発

```sh
npm ci
./node_modules/.bin/tsc --target es2022 --module preserve --strict --outDir dist game.ts
```

ブラウザは直下の `game.js` を読み込みます。開発時に変更を反映するにはビルド後の `dist/game.js` をそこにコピーしてください。
