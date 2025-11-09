require('dotenv').config();
const axios = require('axios');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.replace(/^--/, '');
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
      args[key] = val;
    }
  }
  return args;
}

async function simulate({ ips = 8, reqsPerIp = 100, target = 'http://localhost:3000/api/login' }) {
  const M = Number(ips);
  const reqs = Number(reqsPerIp);
  const N = M * reqs;
  const ipsList = Array.from({ length: M }).map((_, i) => `198.51.100.${i + 10}`);
  const start = Date.now();
  const promises = [];
  for (let n = 0; n < N; n++) {
    const ip = ipsList[Math.floor(Math.random() * ipsList.length)];
    promises.push(axios.post(target, {}, { headers: { 'x-forwarded-for': ip } }).catch(() => null));
  }
  await Promise.all(promises);
  const duration = Date.now() - start;
  console.log(`Sent ${N} requests to ${target} from ${M} IPs in ${duration}ms`);
}

const args = parseArgs(process.argv);
simulate({ ips: Number(args.ips) || undefined, reqsPerIp: Number(args.reqs) || Number(args['reqs-per-ip']) || undefined, target: args.target || undefined })
  .catch((e) => console.error(e));