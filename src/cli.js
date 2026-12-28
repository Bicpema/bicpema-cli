// bicpemaコマンドの引数解釈と対話処理。
// ファイル生成と入力の検証は src/newSimulation.js が担う。

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  createSimulation,
  validateDirName,
  validateTitle
} from "./newSimulation.js";

const templateDir = fileURLToPath(
  new URL("../templates/simulation", import.meta.url)
);

const USAGE = `使い方:
  bicpema new [フォルダー名] [オプション]

シミュレーションの雛形を生成します。
タイトルとフォルダー名を指定しない場合は、対話形式で入力します。

オプション:
  -t, --title <タイトル>  シミュレーションの日本語のタイトル
  -d, --dir <パス>        生成先ディレクトリ（既定: vite/simulations）
  -h, --help              このヘルプを表示する
  -v, --version           バージョンを表示する
`;

/**
 * 検証を通過するまで入力を繰り返し求める関数と、後始末の関数を作る。
 * @param {NodeJS.ReadableStream} input
 * @param {NodeJS.WritableStream} output
 * @param {NodeJS.WritableStream} errorOutput
 */
function createPrompter(input, output, errorOutput) {
  const rl = createInterface({ input, output });
  // question() は待機中以外に届いた行を捨てるため、パイプ入力でも取りこぼさないよう行イテレーターで読む
  const lines = rl[Symbol.asyncIterator]();

  /**
   * @param {string} prompt
   * @param {(value: string) => string | null} validate
   * @returns {Promise<string>}
   */
  async function ask(prompt, validate) {
    output.write(prompt);
    const { value: line, done } = await lines.next();
    if (done) {
      throw new Error("入力が中断されました。");
    }
    const value = line.trim();
    const error = validate(value);
    if (error === null) {
      return value;
    }
    errorOutput.write(`\nエラー: ${error}\n\n`);
    return ask(prompt, validate);
  }

  return { ask, close: () => rl.close() };
}

/**
 * 引数で指定された値を検証し、不正な場合は例外を投げる。
 * @param {string | undefined} value
 * @param {(value: string) => string | null} validate
 */
function assertValid(value, validate) {
  if (value === undefined) return;
  const error = validate(value);
  if (error !== null) {
    throw new Error(error);
  }
}

/**
 * bicpemaコマンドを実行する。
 * @param {object} options
 * @param {string[]} options.argv コマンド名を除いた引数
 * @param {string} options.cwd 生成先の基準ディレクトリ
 * @param {NodeJS.ReadableStream} options.input
 * @param {NodeJS.WritableStream} options.output
 * @param {NodeJS.WritableStream} options.errorOutput
 * @returns {Promise<number>} 終了コード
 */
export async function run({ argv, cwd, input, output, errorOutput }) {
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        title: { type: "string", short: "t" },
        dir: { type: "string", short: "d", default: "vite/simulations" },
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" }
      }
    });

    if (values.version) {
      const packageJson = readFileSync(
        new URL("../package.json", import.meta.url),
        "utf-8"
      );
      output.write(`${JSON.parse(packageJson).version}\n`);
      return 0;
    }

    const [command, dirNameArg, ...rest] = positionals;
    if (values.help || command === undefined) {
      output.write(USAGE);
      return 0;
    }
    if (command !== "new" || rest.length > 0) {
      errorOutput.write(`エラー: 引数が正しくありません。\n\n${USAGE}`);
      return 1;
    }

    const simulationsDir = resolve(cwd, values.dir);
    if (!existsSync(simulationsDir)) {
      throw new Error(
        `生成先「${values.dir}」がありません。リポジトリのルートで実行するか、--dirで指定してください。`
      );
    }

    /** @param {string} value */
    const checkDirName = (value) => validateDirName(value, simulationsDir);
    const titleArg = values.title?.trim();
    assertValid(titleArg, validateTitle);
    assertValid(dirNameArg, checkDirName);

    let title = titleArg;
    let dirName = dirNameArg;
    if (title === undefined || dirName === undefined) {
      const { ask, close } = createPrompter(input, output, errorOutput);
      try {
        title ??= await ask(
          "シミュレーションのタイトルを日本語で入力してください：",
          validateTitle
        );
        dirName ??= await ask(
          "シミュレーションのフォルダー名を半角英小文字・数字およびハイフン（-）区切りで入力してください（例: doppler, projectile-motion）：",
          checkDirName
        );
      } finally {
        close();
      }
    }

    createSimulation({ templateDir, simulationsDir, title, dirName });
    output.write(
      `\n${values.dir}/ に「${title}」のフォルダー「${dirName}」を生成しました。\n`
    );
    return 0;
  } catch (error) {
    errorOutput.write(
      `\nエラー: ${error instanceof Error ? error.message : error}\n`
    );
    return 1;
  }
}
