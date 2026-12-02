const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...JSON_HEADERS,
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "Content-Type, Authorization",
      "access-control-max-age": "86400",
      "vary": "Origin",
      "cache-control": "no-store"
    }
  });
}

function extractOutputText(response) {
  for (const item of response.output || []) {
    if (item.type !== "message") continue;
    for (const part of item.content || []) {
      if (part.type === "output_text" && typeof part.text === "string") return part.text;
    }
  }
  return "";
}

function cleanProjectData(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const allowed = ["project", "client", "task", "audience", "goal", "deliverables", "style", "deadline", "constraints"];
  const clean = {};
  for (const key of allowed) {
    const raw = value[key];
    if (raw === undefined || raw === null) { clean[key] = ""; continue; }
    if (typeof raw !== "string" || raw.length > 2000) return null;
    clean[key] = raw.trim();
  }
  return clean;
}

const analysisSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string" },
    missing_fields: { type: "array", items: { type: "string" } },
    client_questions: { type: "array", items: { type: "string" } },
    creative_directions: { type: "array", items: { type: "string" } },
    risks_and_conflicts: { type: "array", items: { type: "string" } },
    next_steps: { type: "array", items: { type: "string" } }
  },
  required: ["summary", "missing_fields", "client_questions", "creative_directions", "risks_and_conflicts", "next_steps"]
};

export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || "https://sun-diz.github.io";
    const origin = request.headers.get("Origin") || "";
    if (origin && origin !== allowedOrigin) {
      return new Response("Origin not allowed", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": allowedOrigin,
          "access-control-allow-methods": "POST, OPTIONS",
          "access-control-allow-headers": "Content-Type, Authorization",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }

    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ status: "ok", service: "SUNDIZ Briefmate API", aiConfigured: Boolean(env.OPENAI_API_KEY) }, 200, allowedOrigin);
    }
    if (request.method !== "POST" || url.pathname !== "/api/analyze") {
      return json({ error: "Not found" }, 404, allowedOrigin);
    }
    if (!env.BRIEFMATE_ACCESS_TOKEN || !env.OPENAI_API_KEY) {
      return json({ error: "The service is not configured yet." }, 503, allowedOrigin);
    }

    const authorization = request.headers.get("Authorization") || "";
    const suppliedToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (suppliedToken.length !== env.BRIEFMATE_ACCESS_TOKEN.length ||
        suppliedToken !== env.BRIEFMATE_ACCESS_TOKEN) {
      return json({ error: "Unauthorized" }, 401, allowedOrigin);
    }

    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > 16000) return json({ error: "Request is too large." }, 413, allowedOrigin);

    let body;
    try { body = await request.json(); }
    catch { return json({ error: "Invalid JSON." }, 400, allowedOrigin); }

    const project = cleanProjectData(body?.project);
    const language = body?.language === "ru" ? "ru" : body?.language === "en" ? "en" : null;
    if (!project || !language) return json({ error: "A valid project and language are required." }, 400, allowedOrigin);
    if (!project.project && !project.task) return json({ error: "Add a project name or task description first." }, 400, allowedOrigin);

    const instructions = language === "ru"
      ? "Ты — SUNDIZ Briefmate, профессиональный помощник графического дизайнера. Анализируй только предоставленные сведения. Не выдумывай факты о клиенте, аудитории, бюджете или бренде. Чётко отделяй выводы от предположений. Если данных мало, укажи это и задай конкретные вопросы клиенту. Предлагай применимые творческие направления, но не выдавай их за утверждённые решения. Верни результат строго по JSON Schema."
      : "You are SUNDIZ Briefmate, a professional assistant for graphic designers. Analyze only the supplied information. Do not invent facts about the client, audience, budget, or brand. Clearly separate conclusions from assumptions. If information is insufficient, say so and ask specific client questions. Suggest practical creative directions without presenting them as approved decisions. Return the result strictly using the JSON Schema.";

    const input = JSON.stringify({ language, project });
    let upstream;
    try {
      upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6.2-astra",
          store: false,
          instructions,
          input,
          max_output_tokens: 1100,
          text: {
            format: {
              type: "json_schema",
              name: "brief_review",
              strict: true,
              schema: analysisSchema
            }
          }
        })
      });
    } catch {
      return json({ error: "Could not reach the model provider. Try again later." }, 502, allowedOrigin);
    }

    const responseText = await upstream.text();
    if (!upstream.ok) {
      // Do not expose upstream response bodies, which may contain operational details.
      return json({ error: upstream.status === 429 ? "The model quota or rate limit was reached." : "The model request failed.", providerStatus: upstream.status }, 502, allowedOrigin);
    }

    let response;
    try { response = JSON.parse(responseText); }
    catch { return json({ error: "The model returned an unreadable response." }, 502, allowedOrigin); }

    const outputText = extractOutputText(response);
    if (!outputText) return json({ error: "The model did not return a completed text result." }, 502, allowedOrigin);
    try {
      const analysis = JSON.parse(outputText);
      return json({ analysis }, 200, allowedOrigin);
    } catch {
      return json({ error: "The model response did not match the expected structure." }, 502, allowedOrigin);
    }
  }
};
