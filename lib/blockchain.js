import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';

let contract;

export async function getProviderAndWallet() {
  const { HARDAHAT_RPC = 'http://127.0.0.1:8545', BACKEND_PRIVATE_KEY } = process.env;
  if (!BACKEND_PRIVATE_KEY) throw new Error('BACKEND_PRIVATE_KEY not set');
  const provider = new ethers.providers.JsonRpcProvider(HARDAHAT_RPC);
  const wallet = new ethers.Wallet(BACKEND_PRIVATE_KEY, provider);
  return { provider, wallet };
}

export async function getContract() {
  if (contract) return contract;
  const { CONTRACT_ADDRESS } = process.env;
  if (!CONTRACT_ADDRESS) throw new Error('CONTRACT_ADDRESS not set');
  const { wallet } = await getProviderAndWallet();
  const abiPath = path.join(process.cwd(), 'blockchain', 'artifacts', 'contracts', 'DdosLogger.sol', 'DdosLogger.json');
  const abi = JSON.parse(fs.readFileSync(abiPath, 'utf8')).abi;
  contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
  return contract;
}

export async function reportHashOnChain(ipHash, count) {
  const contract = await getContract();
  const tx = await contract.reportHash(ipHash, ethers.BigNumber.from(count));
  const receipt = await tx.wait();
  return { txHash: receipt.transactionHash };
}