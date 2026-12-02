# SUNDIZ Briefmate

**An open-source, bilingual (Russian/English) AI-assisted brief builder for graphic designers.**

SUNDIZ Briefmate helps designers turn an unstructured client request into a clear, editable design brief. The first milestone is a no-cost browser prototype: it runs locally, requires no API key, and produces a structured brief from the information entered by the user.

## Current status

**Prototype / early development.** The current version is a lightweight front-end MVP. Its brief generation is rule-based and does not call an AI model yet. This keeps the project usable without paid API access while the workflow and data structure are validated.

## Features

- Russian and English interface
- Guided client-request form
- Structured brief preview
- Editable project details, audience, goals, deliverables, style, constraints and deadline
- Copy brief as Markdown
- No account, backend, API key or paid service required

## Run locally

No build step is required.

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

For a local development server, run:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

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

## Roadmap

- [x] Publish project repository
- [x] Build bilingual no-key prototype
- [ ] Validate the brief structure with working designers
- [ ] Add export to Markdown and JSON
- [ ] Add optional AI provider adapters (users supply their own API key)
- [ ] Add privacy and data-handling documentation
- [ ] Add automated tests

## Privacy

The prototype processes form data in the browser. It does not send entered project information to a server. Do not enter confidential client information into third-party AI services unless you have permission and understand that provider's data policy.

## Contributing

Issues, suggestions and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).

---

Created by **SUNDIZ**.
