import { postFile } from "./api";
import type { TabularResult } from "../types";

export function analyzeTabularDataset(file: File) {
  return postFile<TabularResult>("/api/tabular/analyze", file);
}