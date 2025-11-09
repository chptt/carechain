const hre = require('hardhat');

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying with:', deployer.address);
  const Ddos = await hre.ethers.getContractFactory('DdosLogger');
  const ddos = await Ddos.deploy();
  await ddos.deployed();
  console.log('DdosLogger deployed at:', ddos.address);

  const reporterAddress = process.env.BACKEND_PUBLIC_ADDRESS || deployer.address;
  const tx = await ddos.setReporter(reporterAddress);
  await tx.wait();
  console.log('Reporter set to:', reporterAddress);
}

main().catch((e) => { console.error(e); process.exit(1); });