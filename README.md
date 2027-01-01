# bicpema-cli

[Bicpema](https://github.com/Bicpema/bicpema) のシミュレーション開発を支援するCLIです。パッケージ名は `@bicpema/cli`、コマンド名は `bicpema` です。

## インストール

npmのgit依存として、タグを指定してインストールします。

```bash
npm install --save-dev github:Bicpema/bicpema-cli#v0.2.1
```

## 使い方

シミュレーションを格納するリポジトリのルートで実行します。

```bash
# 対話形式でタイトルとフォルダー名を入力する
npx bicpema new

# 引数で指定する
npx bicpema new doppler --title ドップラー効果
```

| オプション      | 内容                                           |
| --------------- | ---------------------------------------------- |
| `-t, --title`   | シミュレーションの日本語のタイトル             |
| `-d, --dir`     | 生成先ディレクトリ（既定: `vite/simulations`） |
| `-h, --help`    | ヘルプを表示する                               |
| `-v, --version` | バージョンを表示する                           |

フォルダー名は、半角英小文字・数字をハイフンで区切った形式です。

## 生成される雛形

`templates/simulation/` を生成先にコピーします。雛形は次の構成を利用側に要求します。

- [`@bicpema/lib`](https://github.com/Bicpema/bicpema-lib) （v0.6.0以降）と `p5`（v2系）がインストールされていること
- 生成先の1つ上の階層に `css/tailwind.css` があること（`vite/css/tailwind.css`）
- `<bicpema-*>` タグを展開する `@bicpema/lib/vite-plugin` をViteに設定していること

## 開発

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run format:check
```

利用側のリポジトリで変更中の内容を確認するには、利用側で `npm install ../bicpema-cli --no-save` を実行します。

## リリース

1. `package.json` の `version` を更新し、`main` へマージします。
1. `version` に合わせたタグ（`vX.Y.Z`）を作成してpushします。
1. 利用側のリポジトリで参照するタグを更新します。

### npm registryへの公開

初回のみ、次の作業が必要です。

1. npmに `bicpema` Organizationを作成します（`@bicpema` スコープに必要です）。
1. `npm login` のあと、リポジトリのルートで `npm publish` を実行します。
1. npmのパッケージ設定で、Trusted Publisherに本リポジトリと `publish.yml` を登録します。
1. GitHubのリポジトリ変数 `NPM_PUBLISH_ENABLED` に `true` を設定します。

以降は、タグのpushで `publish.yml` が公開します。
