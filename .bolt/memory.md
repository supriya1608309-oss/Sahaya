# Project memory

## Product intent & audience

- SAHAYA AI — "Humanity Without Boundaries": multilingual humanitarian assistance site.
- Audience: people in India (incl. low-literacy users); explain a problem in plain language → simple empathetic guidance + relevant helplines.
- Core flow: text input → "Ask SAHAYA" → short reply with next steps + helplines → optional spoken playback ("Listen") via Sarvam AI TTS.
- Fully trilingual: English, हिन्दी, मराठी — UI, guidance replies, and TTS all follow the single language selector.

## Brand personality & voice

- Warm, empathetic, reassuring; simple plain language for low-literacy users.
- Short replies with clear next steps; same tone enforced across all three languages via per-language prompts.

## Visual design & UX direction

- Warm green-and-cream palette; welcoming, non-clinical feel.
- Large accessible text box with example prompts; prominent submit button.
- Helpline card grid, tap-to-call, with language-specific helplines (English/Hindi shared set + Marathi-specific set); prominent emergency banner directing to 112/108.
- Lucide icons; JSX + Tailwind via vite-react template; `@/` path alias. Existing design must be preserved — new features integrate without altering layout.

## Decisions, constraints & rationale

- Sarvam key stays server-side (Supabase edge function secret `SARVAM_API_KEY`); browser never sees it.
- TTS: Sarvam Bulbul v4 Flash, base64 audio in JSON. Verified speakers from official SDK voice catalogue: `simran_en_customer` (en-IN), `aparna_hi_customer` (hi-IN), `nilesh_mr_conversation` (mr-IN). Speaker IDs must come from the catalogue, never guessed.
- Chat: per-language prompts (en/hi/mr); strip `<think>` tags before display.
- DB conversation log constraint extended to allow 'mr' (was en/hi only) — would have silently rejected Marathi rows.
- RLS enabled, no public policies (server-only writes); inputs validated.
- Graceful degradation if key missing: friendly "not configured yet" message.
- Stick to template stack (React hooks, Tailwind, lucide-react) unless required.
- Document `lang` attribute updates with selected language; error messages surface exact TTS failure reasons rather than failing silently.

## Open questions & assumptions

- Live TTS playback not click-tested by assistant — user asked to verify Listen in all three languages; any voice failure will now report a reason.
- Assumed India-focused helplines are sufficient; may need state/region-specific expansion.
- Assumed TTS voice/language should match the selected UI language (now implemented per-language).