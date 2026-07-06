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
- invalid CSV validation,
- queue export as CSV,
- cash-at-risk summary,
- business rules for dunning stages,
- risk-based queue sorting,
- AI-assisted communication draft pattern,
- human-in-the-loop review.

## Limitations

- Uses synthetic receivables data only.
- Runs entirely in the browser with vanilla HTML, CSS and JavaScript.
- Does not send emails, connect to ERP systems or call a collections API.
- Risk scoring is deterministic demo logic, not a production credit-risk model.
- CSV parsing expects a simple `customer,invoice,amount,days` shape.

## Future improvements

- Add CSV upload for larger synthetic AR queues.
- Add payment promise dates and customer-level collection history.
- Export a full dunning pack with queue, recommended action and draft message.
- Add configurable dunning thresholds for different markets or customer segments.
- Build a backend version that can validate larger files and produce audit logs.
