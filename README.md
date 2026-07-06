# AR Dunning Assistant Demo

Static browser tool showing a credit-control automation pattern:

```text
editable synthetic receivables CSV -> risk queue -> dunning stage -> reviewable email draft
```

## Safety

This demo uses synthetic data only. It does not send emails and does not connect to any API.

## Run locally

Open `index.html` in a browser, or run:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173`.

## Live demo

https://krapcys1-maker.github.io/ar-dunning-assistant-demo/

## What it demonstrates

- overdue invoice prioritization,
- editable CSV parsing,
- business rules for dunning stages,
- risk-based queue sorting,
- AI-assisted communication draft pattern,
- human-in-the-loop review.
