# payments module

Payment recording, idempotency, reversals and receipts.

Layout: domain/ (pure rules, no I/O), server/ (services, actions), components/ (UI).
Existing logic currently lives in src/features/payments; migrate incrementally.
