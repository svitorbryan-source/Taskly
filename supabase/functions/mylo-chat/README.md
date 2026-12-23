# Mylo Intelligence Router

The `mylo-chat` Edge Function uses a unified conversational interface with internal intent routing. Users do not choose a specialist or model.

## Source files

- `index.ts`: authenticated Edge Function, context assembly, Google Workspace integration, structured response validation and model fallback loop.
- `intent-router.mjs`: intent classification, specialist instructions and model-tier selection.
- `intent-router.test.mjs`: Node.js built-in tests for intent classification and model fallback selection.

Run the routing tests from this directory with `node --test intent-router.test.mjs`.

## Runtime routing

| Intent | Specialist guidance | Model order |
|---|---|---|
| General | General assistant | Gemini 3.5 Flash-Lite → Gemini 3.1 Flash-Lite |
| Coding | Software engineering and authorized security | Gemini 3.5 Flash → Flash-Lite → 3.1 Flash-Lite |
| Learning | Stepwise tutoring and practice | Gemini 3.5 Flash → Flash-Lite → 3.1 Flash-Lite |
| Business | Realistic business and income planning | Gemini 3.5 Flash → Flash-Lite → 3.1 Flash-Lite |
| Wellbeing | Supportive, non-diagnostic guidance | Gemini 3.5 Flash → Flash-Lite → 3.1 Flash-Lite |
| Creative | Product, interface and visual direction | Gemini 3.5 Flash → Flash-Lite → 3.1 Flash-Lite |
| Research | Evidence-aware research and comparison | Gemini 3.5 Flash → Flash-Lite → 3.1 Flash-Lite |

Routing uses the current message and a small recent conversational window for short follow-ups. A message with an image is not automatically classified as creative when its accompanying text identifies another task.

## Preserved contracts

- Supabase Auth JWT verification remains enabled.
- The Edge Function still validates the user with `auth.getUser(token)`.
- Existing request fields remain supported: `messages`, `aiLevel`, `memory`, `personalization`, and `workspace`.
- Existing response fields remain: `answer`, `actions`, `memoryUpdates`, and `memoryRemovals`. The response also includes a non-sensitive `intent` field.
- Google Workspace context retrieval and structured task/calendar actions remain in the same handler.
- The specialist model is attempted first; transient/unavailable model responses fall back to the lightweight models.
- No model key or service secret is included in this source file.

## Safety behavior

- Wellbeing guidance avoids diagnosis and includes crisis escalation instructions for immediate danger.
- Business guidance avoids guaranteed-income claims and warns about scams.
- Coding guidance prioritizes secure, authorized work and does not claim unexecuted deployments or tests.
- Research guidance distinguishes evidence from uncertainty.
- The model is instructed not to claim that image files, projects or external actions were generated unless the relevant integration actually completed them.

## Deployment

The active Supabase function is deployed with `verify_jwt: true`. Update this repository source and the Supabase Edge Function together to keep them synchronized.
