import { NextRequest, NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "fs";
import path from "path";

const DATA_PATH = path.join(process.cwd(), "data", "groups.json");

function readGroups() {
  return JSON.parse(readFileSync(DATA_PATH, "utf-8"));
}

function writeGroups(groups: unknown[]) {
  writeFileSync(DATA_PATH, JSON.stringify(groups, null, 2));
}

export async function GET() {
  const groups = readGroups();
  return NextResponse.json(groups);
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;

  const groups = readGroups();
  const idx = groups.findIndex((g: { id: string }) => g.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  groups[idx] = { ...groups[idx], ...updates };
  writeGroups(groups);
  return NextResponse.json(groups[idx]);
}
