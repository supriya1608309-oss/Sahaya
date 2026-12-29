const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const LANGUAGES = new Set(["en", "hi", "mr, "bn", "ta","te","kn", "ml" , "gu", "pa", "or"]);
const SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech";
const SPEAKERS: Record<string, string> = {
  en: "simran_en_customer",
  hi: "aparna_hi_customer",
  mr: "nilesh_mr_conversation",
};
const MAX_SPEECH_CHARS = 900;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function error(message: string, status = 500): Response {
  return json({ error: message }, status);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return error("Method not allowed", 405);
  }

  try {
    const apiKey = Deno.env.get("SARVAM_API_KEY");
    if (!apiKey) {
      return error("Spoken replies are not configured yet. Please try again later.");
    }

    let body: { text?: unknown; language?: unknown };
    try {
      body = await req.json();
    } catch {
      return error("Invalid request body", 400);
    }

    const text = typeof body.text === "string" ? body.text.trim() : "";
    const language = typeof body.language === "string" ? body.language : "";

    if (!text || text.length > MAX_SPEECH_CHARS) {
      return error("Nothing to speak.", 400);
    }
    if (!LANGUAGES.has(language)) {
      return error("Unsupported language.", 400);
    }

    const res = await fetch(SARVAM_TTS_URL, {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: text.slice(0, MAX_SPEECH_CHARS),
        language_code:
          language === "hi" ? "hi-IN" : language === "mr" ? "mr-IN" : "en-IN",
        model: "bulbul:v4-flash",
        speaker: SPEAKERS[language],
        speech_sample_rate: 22050,
        enable_preprocessing: true,
      }),
    });

    if (res.status === 402 || res.status === 429) {
      return error("Spoken replies have reached their limit right now. Please try again a little later.");
    }
    if (!res.ok) {
      console.error("Sarvam TTS error", res.status, await res.text());
      return error("Could not create the spoken reply right now. Please try again in a moment.");
    }

    const data = await res.json();
    const audios = data?.audios;
    if (!Array.isArray(audios) || typeof audios[0] !== "string" || !audios[0]) {
      return error("Could not create the spoken reply right now. Please try again in a moment.");
    }

    return json({ audioBase64: audios[0] });
  } catch (err) {
    console.error("sahaya-tts failed", err);
    return error("Something went wrong. Please try again.");
  }
});
