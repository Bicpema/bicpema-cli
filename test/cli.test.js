import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { run } from "../src/cli.js";

/** @type {string} */
let cwd;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "bicpema-cli-"));
  mkdirSync(join(cwd, "vite", "simulations"), { recursive: true });
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

/**
 * コマンドを実行し、終了コードと出力を返す。
 * @param {string[]} argv
 * @param {string} [stdin]
 */
async function execute(argv, stdin = "") {
  const input = new PassThrough();
  const output = new PassThrough();
  const errorOutput = new PassThrough();
  input.end(stdin);
  const code = await run({ argv, cwd, input, output, errorOutput });
  return {
    code,
    stdout: String(output.read() ?? ""),
    stderr: String(errorOutput.read() ?? "")
  };
}

/** @param {string} dirName */
function readIndexHtml(dirName) {
  return readFileSync(
    join(cwd, "vite", "simulations", dirName, "index.html"),
    "utf-8"
  );
}

describe("bicpema new", () => {
  it("引数の指定だけで雛形を生成する", async () => {
    const { code } = await execute(["new", "lens", "--title", "レンズ"]);

    expect(code).toBe(0);
    expect(readIndexHtml("lens")).toContain("<title>レンズ</title>");
  });

  it("引数がない場合は対話形式で入力し、不正な値は聞き直す", async () => {
    const { code, stderr } = await execute(["new"], "レンズ\nLens\nlens\n");

    expect(code).toBe(0);
    expect(stderr).toMatch(/半角英小文字/);
    expect(readIndexHtml("lens")).toContain("<title>レンズ</title>");
  });

  it("引数で指定した不正なフォルダー名はエラーになる", async () => {
    const { code, stderr } = await execute(["new", "Lens", "-t", "レンズ"]);

    expect(code).toBe(1);
    expect(stderr).toMatch(/半角英小文字/);
  });

  it("入力が途中で終わった場合はエラーになる", async () => {
    const { code, stderr } = await execute(["new"], "レンズ\n");

    expect(code).toBe(1);
    expect(stderr).toMatch(/中断/);
  });

  it("生成先がない場合はエラーになる", async () => {
    const { code, stderr } = await execute([
      "new",
      "lens",
      "-t",
      "レンズ",
      "--dir",
      "missing"
    ]);

    expect(code).toBe(1);
    expect(stderr).toMatch(/生成先/);
    expect(existsSync(join(cwd, "missing"))).toBe(false);
  });
});

describe("bicpema", () => {
  it("コマンドがない場合は使い方を表示する", async () => {
    const { code, stdout } = await execute([]);

    expect(code).toBe(0);
    expect(stdout).toContain("bicpema new");
  });

  it.each([[["unknown"]], [["new", "--unknown"]]])(
    "不正な引数（%j）はエラーになる",
    async (argv) => {
      const { code } = await execute(argv);

      expect(code).toBe(1);
    }
  );

  it("バージョンを表示する", async () => {
    const { stdout } = await execute(["--version"]);

    expect(stdout).toMatch(/^\d+\.\d+\.\d+/);
  });
});
