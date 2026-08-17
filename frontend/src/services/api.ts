const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export async function postFile<T>(path: string, file: File): Promise<T> {
  const body = new FormData();
  body.append("file", file);

  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    body,
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The analysis engine returned an unreadable response.");
  }

  if (!response.ok) {
    throw new Error("The analysis engine could not process this dataset.");
  }

  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    throw new Error(payload.error);
  }

  return payload as T;
}