#!/usr/bin/env node
import process from "node:process";
import { run } from "../src/cli.js";

process.exitCode = await run({
  argv: process.argv.slice(2),
  cwd: process.cwd(),
  input: process.stdin,
  output: process.stdout,
  errorOutput: process.stderr
});
