import { NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function POST() {
  await execFileAsync("npm", ["run", "db:seed"]);
  return NextResponse.json({ ok: true });
}
