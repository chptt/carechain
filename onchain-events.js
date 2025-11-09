require('dotenv').config();
const { ethers } = require('ethers');

const RPC = process.env.HARDAHAT_RPC || 'http://127.0.0.1:8545';
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || '0x...'; // set in .env
const provider = new ethers.providers.JsonRpcProvider(RPC);

// Minimal ABI for Report event
const abi = [
  "event Report(bytes32 indexed ipHash, uint256 count, uint256 timestamp, address reporter)"
];

async function main(){
  if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === '0x...') {
    console.error('Set CONTRACT_ADDRESS in .env');
    process.exit(1);
  }

  const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, provider);

  console.log('Listening for Report events on', CONTRACT_ADDRESS);
  contract.on('Report', (ipHash, count, timestamp, reporter) => {
    console.log('--- Report event ---');
    console.log('ipHash:', ipHash);
    console.log('count :', count.toString());
    console.log('time  :', new Date(Number(timestamp) * 1000).toISOString());
    console.log('reporter:', reporter);
    console.log('--------------------\n');
  });

  // keep process alive
  process.stdin.resume();
}

main().catch(e => { console.error(e); process.exit(1); });