require('dotenv').config();
const { expect } = require('chai');
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

describe('Backend -> Contract integration (requires local hardhat + deployed)', function () {
  it('calls reportHash via backend wallet', async function () {
    const rpc = process.env.HARDAHAT_RPC || 'http://127.0.0.1:8545';
    const pk = process.env.BACKEND_PRIVATE_KEY;
    const addr = process.env.CONTRACT_ADDRESS;
    if (!pk || !addr) this.skip();

    const provider = new ethers.providers.JsonRpcProvider(rpc);
    const wallet = new ethers.Wallet(pk, provider);
    const abiPath = path.join(__dirname, '..', 'blockchain', 'artifacts', 'contracts', 'DdosLogger.sol', 'DdosLogger.json');
    const abi = JSON.parse(fs.readFileSync(abiPath, 'utf8')).abi;
    const contract = new ethers.Contract(addr, abi, wallet);

    const hash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes('127.0.0.1-salt-2025-01-01'));
    const tx = await contract.reportHash(hash, 5);
    const receipt = await tx.wait();
    expect(receipt.status).to.eq(1);
    const rep = await contract.getReport(hash);
    expect(rep.count).to.eq(5);
  });
});