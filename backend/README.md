# Medical Assistant — Backend

Minimal Express API. One real endpoint:

## `POST /api/analyze`

`multipart/form-data`:
- `images` — one or more image files (jpeg/png/webp/heic), field name `images`, max 5, 15MB each
- `note` — optional text field, free-text context from the patient (e.g. "this is my mom's lab result")

Response:
```json
{
  "report": { "...": "structured report, see src/prompts/systemPrompt.js" },
  "pdfBase64": "..."
}
```

The mobile app renders `report` directly in-app, and can save/share
`pdfBase64` (decoded) as a PDF file.

## `GET /health`

Quick check that the server is up and which model it's configured to use.

## Local dev

```bash
cp .env.example .env   # then paste in your ANTHROPIC_API_KEY
npm install
npm run dev
```

## Notes

- Images are processed in memory (multer memoryStorage) and never written
  to disk — they're base64-encoded and sent straight to the Anthropic API,
  then discarded when the request completes.
- The system prompt (`src/prompts/systemPrompt.js`) asks Claude to return
  strict JSON so the mobile app can render structured sections instead of
  free-form text. If you edit the prompt, keep the JSON shape in sync with
  what `pdfService.js` and the mobile app's `ReportScreen.js` expect.
- CORS is wide open (`cors()`) for local development. Lock this down to
  your app's actual origin before any public deployment.
