# SUNDIZ Briefmate

**An open-source bilingual (Russian/English) workspace and AI-assistant foundation for graphic designers.**

SUNDIZ Briefmate is being developed by SUNDIZ to help independent designers and small creative teams manage client requests, structure design briefs and progressively add AI-assisted creative workflows.

## Current release

**0.4.0 — Designer assistant foundation (in development).** The workspace now includes a local, rule-based brief review. It does not call an AI model. A separate Cloudflare Worker scaffold is provided for a future secured OpenAI integration.

**0.3.0 — Workspace prototype.** This release adds a browser-based multi-project workspace. Projects are stored locally in the user's browser using localStorage. The brief builder remains rule-based and does not call an AI model yet.

### What's included

- Russian and English interface
- Create and switch between multiple projects
- Automatically save project fields in the current browser
- Delete projects from the current browser
- Structured design brief preview
- Copy brief as Markdown
- No account, backend, API key or paid service required

## Run locally

No build step is required. Open `index.html` in a modern browser, or run:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Project structure

```
.
├── index.html
├── styles.css
├── app.js
├── LICENSE
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── .gitignore
```

## Privacy and data storage

The current prototype stores project data in localStorage in the browser on the device where it is used. It does not currently sync projects between devices or send project form data to a SUNDIZ server. Clearing browser data may remove saved projects. Do not enter confidential client information on shared devices.

## Roadmap

- [x] Publish public repository
- [x] Bilingual brief builder
- [x] Multi-project local workspace
- [ ] Export briefs to PDF and JSON
- [x] Add first local brief review (rule-based, no AI/API required)
- [x] Prepare a secured Cloudflare Worker gateway scaffold
- [ ] Connect the frontend to the Worker after private deployment and API billing are available
- [ ] Add user-controlled API key or supported billing configuration
- [ ] Add image/reference analysis
- [ ] Test with independent graphic designers
- [ ] Publish transparent evaluation results

## AI integration status

No OpenAI API call is made in this release. The AI assistant is a planned feature. A future integration must keep secret API credentials on a server and must clearly explain which data is sent to the model provider.

## Contributing

Issues, documentation, translations, accessibility improvements and focused pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Do not publish API keys, passwords or confidential client information.

## License

MIT. See [LICENSE](LICENSE).

Created by **SUNDIZ**.
