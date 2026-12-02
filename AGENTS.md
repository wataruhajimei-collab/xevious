# Xevioush プロジェクト運用ルール

## 変更後の自動デプロイ（必須）

このプロジェクトでコードやアセットを変更した場合、ユーザーへの確認を待たずに**毎回必ず以下の手順まで自動で完了させること**。

1. **キャッシュバージョンの更新**
   - `index.html` 内のスクリプト・Service Worker 登録クエリ（`?v=X.XX`）を新バージョンに更新する。
   - `sw.js` 内の `CACHE_VERSION`（`xevios-vX.XX`）を同じ新バージョンに更新する。
2. **コミット＆GitHubプッシュ（Cloudflare 自動デプロイ）**
   - 動作確認後、`git add -A` → `git commit -m "<変更内容> vX.XX"` → `git push origin main` を実行して Cloudflare へのデプロイを完了させる。
   - PowerShell の実行ポリシーにより `push.ps1` が直接実行できない場合があるため、`git` コマンドを直接実行する。
