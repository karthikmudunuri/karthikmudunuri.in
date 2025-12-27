import type { Work } from "@/types/work";

import fs from "fs";
import path from "path";

export function getWorks(): Work[] {
  try {
    const filePath = path.join(process.cwd(), "data", "works.json");
    const fileContents = fs.readFileSync(filePath, "utf-8");
    const works: Work[] = JSON.parse(fileContents);
    return works.sort((a, b) => new Date(b.created || 0).getTime() - new Date(a.created || 0).getTime());
  } catch (error) {
    console.error("Failed to read works data:", error);
    return [];
  }
}
