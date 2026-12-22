# Wardline — Hospital Analytics Dashboard

An original, mobile-responsive hospital operations reporting prototype for Indian hospitals. Runs in a browser without dependencies, external services, API keys, or a database.

## Features

- OPD consultations, IPD admissions and discharges, lab tests, and capacity reports
- INR revenue by department, operating-expense totals, and revenue less recorded expenses
- Date-range filtering and daily patient activity charts
- Strict aggregate CSV import, CSV template, manual record entry and CSV export
- Printable report / browser print-to-PDF
- Synthetic demo data loaded on startup

## Run locally

Open `index.html` directly in your browser, or use:

```sh
python -m http.server 8000
```

Then open http://localhost:8000. Run the automated calculation and validation tests with `node --test`.

## Data schema

The CSV template is available from the dashboard. Each row represents one calendar day. Count fields are nonnegative integers and all monetary fields are nonnegative amounts in INR.

| Field | Meaning |
| --- | --- |
| date | YYYY-MM-DD, unique reporting day |
| opd | OPD consultations |
| ipd | New IPD admissions |
| discharges | IPD discharges |
| occupied_beds | Occupied beds on the daily snapshot |
| total_beds | Available reporting capacity for that snapshot |
| lab_tests | Laboratory tests performed |
| opd_revenue | OPD revenue in INR |
| ipd_revenue | IPD revenue in INR |
| pharmacy_revenue | Pharmacy revenue in INR |
| lab_revenue | Lab revenue in INR |
| expenses | Recorded operating expenses in INR |

Occupancy is calculated as the sum of occupied beds divided by the sum of available beds across the included daily snapshots. This is a snapshot-based estimate, not a timestamped bed-utilization measure. Revenue less expenses is not a complete profit or accounting statement.

## Privacy and limitations

**This is a prototype, not a production electronic medical record system.** Use test data or aggregate operational data only, never names, phone numbers, IDs, diagnoses, or patient-level records. Data is processed locally in the open tab and is not saved on disk automatically. Export it before closing or refreshing. Imports replace the existing dataset. There is no authentication, backend, durable storage, audit log, multi-user access, formal compliance review, or integration with an existing HMS. These must be added and reviewed before use within a hospital's real production environment.

Do not commit actual hospital records, credentials or exports to GitHub. A private repository is recommended.

## Project files

- `index.html` page layout
- `styles.css` responsive design and printing
- `analytics.js` data validation and calculations
- `app.js` interactive reporting
- `analytics.test.js` automated tests
