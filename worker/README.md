# SUNDIZ Briefmate API (private prototype)

This Worker is the planned server-side gateway between the GitHub Pages frontend and the OpenAI Responses API.

## Important status

The frontend integration is prepared on the `feature/openai-worker-gateway` branch. It stays in local-review mode until the public Worker URL is added to `config.js`. The private access token is entered in the UI and stored only in the current browser.

## Why the Worker exists

- Keeps the OpenAI API key out of the public GitHub repository and browser code.
- Requires a separate private access token for this single-user prototype.
- Restricts browser CORS to the SUNDIZ GitHub Pages origin.
- Limits request size and accepted project fields.
- Sends `store: false` and requests a structured JSON result.
- Does not log submitted project content.

CORS is not authentication. The `BRIEFMATE_ACCESS_TOKEN` is required even if a request comes from an allowed origin.

## Deploy when ready

You need a Cloudflare account and an OpenAI API key with available API billing. Do not deploy the public endpoint until you have set both secrets.

1. Install Wrangler: `npm install -g wrangler`.
2. From this `worker` directory, sign in: `wrangler login`.
3. Create a long random private token (at least 32 random characters). Keep it in a password manager.
4. Set the OpenAI secret: `wrangler secret put OPENAI_API_KEY`.
5. Set the private app token: `wrangler secret put BRIEFMATE_ACCESS_TOKEN`.
6. Deploy: `wrangler deploy`.
7. Check `https://YOUR-WORKER.workers.dev/health`. It should report `status: ok` and `aiConfigured: true`.

Never commit either secret. Never paste the OpenAI key into `app.js`, HTML, GitHub Pages settings, or a public issue.

## Cost and privacy

OpenAI API usage is billed separately from ChatGPT subscriptions. The Worker has an output-token ceiling, but this is not a spending cap. Configure Cloudflare-side rate limits before inviting anyone else. For now, keep the Worker private and do not share its access token.

The current endpoint sends only the nine text fields in the active project. Do not include confidential client data until you have reviewed the provider's data controls and your client agreements.

## Request

```http
POST /api/analyze
Authorization: Bearer YOUR_BRIEFMATE_ACCESS_TOKEN
Content-Type: application/json
```

```json
{
  "language": "ru",
  "project": {
    "project": "Coffee identity",
    "client": "Coffee Room",
    "task": "Brand identity",
    "audience": "Young adults",
    "goal": "Increase recognition",
    "deliverables": "Logo, packaging",
    "style": "Minimal, warm",
    "deadline": "",
    "constraints": ""
  }
}
```

The endpoint returns a structured review with summary, missing fields, client questions, creative directions, risks and next steps. The browser sends the access token in the Authorization header; the OpenAI API key never leaves the Worker.
