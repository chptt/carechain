### Simulate Traffic
curl -X POST http://localhost:3000/api/simulate-traffic -H "Content-Type: application/json" -d '{"N":300,"M":6}'

### List Reports
curl http://localhost:3000/api/admin/ddos-reports

### Quarantine by Hash
curl -X POST http://localhost:3000/api/admin/action -H "Content-Type: application/json" -d '{"ip_hash":"0xabc...","action":"quarantine"}'

### On-chain Report
curl -X POST http://localhost:3000/api/onchain-report -H "Content-Type: application/json" -d '{"ip_hash":"0xabc..."}'