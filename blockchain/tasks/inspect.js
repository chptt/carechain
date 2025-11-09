task('print-events', 'Prints Report events').setAction(async (_, hre) => {
  const network = await hre.ethers.provider.getNetwork();
  console.log('Network:', network.name);
  const address = process.env.CONTRACT_ADDRESS;
  if (!address) throw new Error('CONTRACT_ADDRESS env required');
  const Ddos = await hre.ethers.getContractFactory('DdosLogger');
  const contract = Ddos.attach(address);
  const filter = contract.filters.Report();
  const logs = await contract.queryFilter(filter, 0, 'latest');
  logs.forEach((log) => {
    console.log({ ipHash: log.args.ipHash, count: log.args.count.toString(), ts: log.args.timestamp.toString(), reporter: log.args.reporter });
  });
});