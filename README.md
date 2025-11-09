# CareChain: Blockchain-backed DDoS Logging & Simulation

This repo adds a privacy-preserving DDoS logging layer to an HMS-like app (Next.js) and anchors suspicious activity to a local Hardhat chain. No raw IPs are stored on-chain.

## Tech Stack
- Frontend: Next.js (React), pages for login, appointment, admin monitor
- Backend: Next.js API routes (Node.js)
- DB: MySQL (`ddos_reports`, `ddos_quarantine`)
- Blockchain: Hardhat local chain, Solidity `DdosLogger.sol`
- Web3: ethers.js
- Testing: Hardhat tests + backend integration test

## Quick Start

1. Install deps
   - `npm install`

2. Configure `.env`
   - Copy `.env.example` to `.env` and fill values.
   - Use one Hardhat account as backend service account: set `BACKEND_PRIVATE_KEY` and `BACKEND_PUBLIC_ADDRESS` accordingly.

3. Start local chain
   - `npm run chain`

4. Deploy contract (new terminal)
   - `npm run deploy`
   - Copy printed address into `.env` as `CONTRACT_ADDRESS`

5. Initialize DB
   - Create MySQL DB `carechain` (or your choice).
   - `npm run migrate`

6. Start app
   - `npm run dev`
   - Open `http://localhost:3000`

7. Simulate DDoS traffic
   - Script: `npm run simulate`
   - or API: `curl -X POST http://localhost:3000/api/simulate-traffic -H 'Content-Type: application/json' -d '{"N":300,"M":6}'`

8. View Admin
   - `http://localhost:3000/admin/ddos-monitor`
   - See reports, on-chain status, quarantine/whitelist actions

## How it Works

- Off-chain detection: middleware enforces per-route sliding-window rate limits defined in `lib/policy.json`. When thresholds are exceeded, backend flags and logs.
- Privacy-preserving on-chain logging: backend computes `ipHash = keccak256(utf8(ip + salt + dateBucket))` and calls `reportHash(ipHash, count)` on-chain. Only the hashed value is anchored.
- Off-chain mapping: `ddos_reports` keeps hashed entries with metadata; no raw IP is stored in DB tables.
- Access control: contract uses `Ownable` and `reporter` role. Only reporter can call `reportHash`.
- Admin: lists off-chain reports, checks on-chain aggregation via `getReport`, and allows quarantine/whitelist by hash.

## NPM Scripts
- `dev` – run Next.js dev server
- `chain` – start Hardhat local chain
- `deploy` – deploy contract and set reporter
- `test:chain` – run Solidity tests
- `test:backend` – run backend integration test (requires env)
- `simulate` – run Node script to hammer endpoints
- `migrate` – apply SQL migrations

## API Endpoints
- `POST /api/login` – demo login (rate-limited)
- `POST /api/create-appointment` – demo appointment (rate-limited)
- `GET /api/admin/ddos-reports` – list recent reports
- `POST /api/admin/action` – `{ ip_hash, action: 'quarantine'|'whitelist' }`
- `POST /api/onchain-report` – `{ ip_hash }` → returns `{ count, lastSeen }`
- `POST /api/simulate-traffic` – `{ N, M, routes }` to generate local traffic

## Tests
- Contract unit tests: `npm run test:chain`
- Backend integration: `npm run test:backend` (requires `HARDAHAT_RPC`, `CONTRACT_ADDRESS`, `BACKEND_PRIVATE_KEY`)

## Security & Privacy
- No raw IPs on-chain.

### Quarantine & Auto-Blocking (Compliance-First)
- The admin can set quarantine/whitelist flags by hashed IP via `POST /api/admin/action`.
- For infrastructure-level blocking, see `scripts/block-ip.sh` (iptables/nftables, Nginx example).
- Before enabling any automated blocks:
  - Confirm legal and policy approvals in your jurisdiction.
  - Maintain allowlists and emergency bypass procedures.
  - Prefer temporary blocks and periodic review; log decisions for audit.
  - Stage rollout: log-only → shadow-mode → human-in-the-loop → automated.
  - Test in non-production and use change-management for firewall/Nginx updates.

- Salt must remain secret and be rotated; see `SALT_SECRET` and `SALT_ID`.
- Hashing: `keccak256(utf8(ip + salt + YYYY-MM-DD))` to avoid cross-day linkability.
- Backend signs transactions using server-only private key.
- Admin-only access to off-chain mappings via backend endpoints.

See `docs/threat_model.md` for details and tradeoffs.

## Hardhat Tasks
- Print events: `cd blockchain && npx hardhat print-events --network localhost`

## Postman/Curl
See `docs/curl-examples.md` for ready-to-use curl commands.