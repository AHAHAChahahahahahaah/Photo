import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, "../../data/photos.json");

function load(): string[] {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

function save(fileIds: string[]): void {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(fileIds, null, 2));
}

export function addPhoto(fileId: string): void {
  const ids = load();
  if (!ids.includes(fileId)) {
    ids.push(fileId);
    save(ids);
  }
}

export function getRandomPhoto(): string | null {
  const ids = load();
  if (ids.length === 0) return null;
  return ids[Math.floor(Math.random() * ids.length)] ?? null;
}

export function getPhotoCount(): number {
  return load().length;
}
