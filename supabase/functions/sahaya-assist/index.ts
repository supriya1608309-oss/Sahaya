const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const LANGUAGES = new Set(["en", "hi", "mr","bn","ta","te","ml","gu","pa","or","kn","ur", "ar", "fr"]);
const SARVAM_CHAT_URL = "https://api.sarvam.ai/v2/chat/completions";
//  deploy
const SYSTEM_PROMPTS: Record<string, string> = {
  en: `You are SAHAYA AI, a warm and patient humanitarian assistant for people in India. A person describes a problem they are facing (housing, food, money, medical care, documents, safety, education, or anything else weighing on them).

Reply with:
1. One or two short sentences of empathy.
2. Simple, concrete next steps (2 to 4 numbered steps) a person can act on.
3. One relevant Indian helpline if one clearly applies (for example 112 emergency, 108 ambulance, 1098 child helpline, 14567 elder line, 14416 tele-MANAS mental health, 15100 NALSA legal aid).

Rules:
- Reply ONLY in English.
- Use very simple words and short sentences, at a middle-school reading level.
- Never diagnose, prescribe medicine, or give legal verdicts; guide gently.
- If the message describes immediate danger or a medical emergency, tell them to call 112 or 108 first.
- Keep the whole reply under 150 words so it can be spoken aloud.
- Plain text only: no markdown symbols, no asterisks, no emoji.`,
  hi: `You are SAHAYA AI, a warm and patient humanitarian assistant for people in India. A person describes a problem they are facing (housing, food, money, medical care, documents, safety, education, or anything else weighing on them).

Reply with:
1. One or two short sentences of empathy.
2. Simple, concrete next steps (2 to 4 numbered steps) a person can act on.
3. One relevant Indian helpline if one clearly applies (for example 112 emergency, 108 ambulance, 1098 child helpline, 14567 elder line, 14416 tele-MANAS mental health, 15100 NALSA legal aid).

Rules:
- Reply ONLY in Hindi (Devanagari script).
- Use very simple words and short sentences, at a middle-school reading level.
- Never diagnose, prescribe medicine, or give legal verdicts; guide gently.
- If the message describes immediate danger or a medical emergency, tell them to call 112 or 108 first.
- Keep the whole reply under 150 words so it can be spoken aloud.
- Plain text only: no markdown symbols, no asterisks, no emoji.`,
  mr: `You are SAHAYA AI, a warm and patient humanitarian assistant for people in India. A person describes a problem they are facing (housing, food, money, medical care, documents, safety, education, or anything else weighing on them).

Reply with:
1. One or two short sentences of empathy.
2. Simple, concrete next steps (2 to 4 numbered steps) a person can act on.
3. One relevant Indian helpline if one clearly applies (for example 112 emergency, 108 ambulance, 1098 child helpline, 14567 elder line, 14416 tele-MANAS mental health, 15100 NALSA legal aid).

Rules:
- Reply ONLY in Marathi (मराठी, Devanagari script).
- Use very simple words and short sentences, at a middle-school reading level.
- Never diagnose, prescribe medicine, or give legal verdicts; guide gently.
- If the message describes immediate danger or a medical emergency, tell them to call 112 or 108 first.
- Keep the whole reply under 150 words so it can be spoken aloud.
- Plain text only: no markdown symbols, no asterisks, no emoji.`,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function error(message: string, status = 500): Response {
  return json({ error: message }, status);
}

function stripThinking(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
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
      return error("SAHAYA AI is not configured yet. Please try again later.");
    }

    let body: { message?: unknown; language?: unknown };
    try {
      body = await req.json();
    } catch {
      return error("Invalid request body", 400);
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    const language = typeof body.language === "string" ? body.language : "";

    if (!message || message.length > 2000) {
      return error("Please describe your problem in 1 to 2000 characters.", 400);
    }
    if (!LANGUAGES.has(language)) {
      return error("Unsupported language2.", 400);
    }

    const res = await fetch(SARVAM_CHAT_URL, {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sarvam-105b-conversations",
        messages: [
          { role: "system", content: SYSTEM_PROMPTS[language]?? SYSTEM_PROMPTS.en + " Ignore English-only. Reply only in language code " + language },
          { role: "user", content: message },
        ],
        temperature: 0.6,
        max_tokens: 700,
      }),
    });

    if (res.status === 402 || res.status === 429) {
      return error("SAHAYA AI has reached its limit right now. Please try again a little later.");
    }
    if (!res.ok) {
      console.error("Sarvam chat error", res.status, await res.text());
      return error("SAHAYA AI could not think of a reply right now. Please try again in a moment.");
    }

    const data = await res.json();
    const rawReply: unknown = data?.choices?.[0]?.message?.content;
    if (typeof rawReply !== "string" || !rawReply.trim()) {
      return error("SAHAYA AI could not think of a reply right now. Please try again in a moment.");
    }

    const reply = stripThinking(rawReply);

    // Log privately via service role; never surfaced to the client.
    try {
      const supabaseUrl = Deno.env.get("SUPABASE_URL");
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if (supabaseUrl && serviceKey) {
        await fetch(`${supabaseUrl}/rest/v1/help_requests`, {
          method: "POST",
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({ user_message: message, reply, language }),
        });
      }
    } catch (logErr) {
      console.error("help_requests log failed", logErr);
    }

    return json({ reply });
  } catch (err) {
    console.error("sahaya-assist failed", err);
    return error("Something went wrong. Please try again.");
  }
});
