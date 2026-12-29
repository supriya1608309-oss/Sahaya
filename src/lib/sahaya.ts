import { Language } from "./i18n";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

function headers(): HeadersInit {
  return {
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    "Content-Type": "application/json",
  };
}

export async function askSahaya(
  message: string,
  language: Language
): Promise<string> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/sahaya-assist`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ message, language }),
  });

  if (!res.ok) {
    let msg = "";
    try {
      const errData: unknown = await res.json();
      if (errData && typeof errData === "object" && "error" in errData) {
        const e = (errData as { error: unknown }).error;
        if (typeof e === "string") msg = e;
      }
    } catch {
      // keep generic message below
    }
    throw new Error(msg || `Request failed (${res.status})`);
  }

  const data: unknown = await res.json();
  if (
    !data ||
    typeof data !== "object" ||
    !("reply" in data) ||
    typeof (data as { reply: unknown }).reply !== "string"
  ) {
    throw new Error("Unexpected response");
  }
  return (data as { reply: string }).reply;
}

export async function speakReply(
  text: string,
  language: Language
): Promise<string> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/sahaya-tts`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ text, language }),
  });

  if (!res.ok) {
    let msg = "";
    try {
      const errData: unknown = await res.json();
      if (errData && typeof errData === "object" && "error" in errData) {
        const e = (errData as { error: unknown }).error;
        if (typeof e === "string") msg = e;
      }
    } catch {
      // keep generic message below
    }
    throw new Error(msg || `Request failed (${res.status})`);
  }

  const data: unknown = await res.json();
  if (
    !data ||
    typeof data !== "object" ||
    !("audioBase64" in data) ||
    typeof (data as { audioBase64: unknown }).audioBase64 !== "string"
  ) {
    throw new Error("Unexpected response");
  }
  const audioBase64 = (data as { audioBase64: string }).audioBase64;
  return `data:audio/wav;base64,${audioBase64}`;
}
