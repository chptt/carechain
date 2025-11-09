## Threat Model (Short)

What goes on-chain:
- `bytes32 ipHash`, aggregated `count`, `timestamp` via event and mapping. No raw IP, no patient data.

What stays off-chain:
- Detection metadata in `ddos_reports` keyed by `ip_hash`. Salt ID reference only; salt value is kept secret in backend env/secrets vault.

Risks:
- Replay: Same hash can be reported multiple times; mitigated by aggregation and date-bucketing.
- Linkability: Without date bucket, same IP across days would link; mitigated by `YYYY-MM-DD` bucket.
- Salt exposure: If salt leaks, hashes can be brute-forced; mitigated by rotating `SALT_SECRET`, monitoring, and restricting access.

Legal/regulatory notes:
- Hospital data is sensitive (PHI). Do not link on-chain entries with patient records.
- Admin endpoints must be access-controlled in production; demo omits auth for brevity.