# AGENTS.md

このファイルはリポジトリ全体の開発者向けインストラクションです。プロジェクト概要、開発コマンド、リリース手順は [README.md](./README.md) を参照してください。

## フォルダー構成

- `.github/` : GitHub関連の設定ファイルを格納するフォルダー
- `bin/` : コマンドのエントリーポイントを格納するフォルダー
- `src/` : コマンドの実装を格納するフォルダー
- `templates/` : シミュレーションの雛形を格納するフォルダー
- `test/` : Vitestによる単体テストを格納するフォルダー
- `types/` : 雛形の型チェックに使う型定義を格納するフォルダー

## 実装の注意点

- 配布するコードはJavaScript（JSDocで型を記述）で書きます。Node.jsは `node_modules` 内のTypeScriptを実行できません。
- 雛形を変更した場合は、利用側（Bicpema/bicpema）で生成してビルドできることを確認してください。
- 雛形はp5.jsのインスタンスモード（`new p5(sketch)`）で記述します。

## 変更後のチェック

- TypeScript・JavaScript: `npm run lint` / `npm run typecheck` / `npm test`
- Markdown: `npm run lint:md`
- すべての変更: `npm run format:check` / `npm run lint:spell`

## コミットメッセージ

日本語で記述し、先頭に変更の種類を示す接頭辞を付けてください（`feat:` / `fix:` / `docs:` / `style:` / `refactor:` / `perf:` / `test:` / `chore:`）。

## ブランチ運用方針

- ブランチは `main` から `<type>/<内容を表す簡潔な日本語スラッグ>` の形式で作成します。`<type>` は `feat:` の場合は `feature`、それ以外はコミットメッセージの接頭辞と同じです。
- 並行して作業する場合は、`.claude/worktrees/` 配下に `git worktree` を作成します。
- `main` へのマージは必ずPull Request経由で行います。CIの成功とレビュー承認を確認してからマージしてください。

## Pull Requestの作成手順

- 本文は 組織共通の[pull_request_template.md](https://github.com/Bicpema/.github/blob/main/.github/pull_request_template.md) の項目を省略せず記入します。対応するIssueがある場合は `Closes #<番号>` で紐付けます。
- タイトルはコミットメッセージと同じ `<type>: <変更内容の要約>` 形式にします。
- ラベルは [.github/release.yml](.github/release.yml) のカテゴリに対応するものを付けます。
