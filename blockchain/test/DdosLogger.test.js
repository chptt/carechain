const { expect } = require('chai');

describe('DdosLogger', function () {
  it('deploys and sets reporter', async function () {
    const [owner, reporter, other] = await ethers.getSigners();
    const Ddos = await ethers.getContractFactory('DdosLogger');
    const ddos = await Ddos.connect(owner).deploy();
    await ddos.deployed();
    await ddos.connect(owner).setReporter(reporter.address);
    expect(await ddos.reporter()).to.eq(reporter.address);
    await expect(ddos.connect(other).reportHash(ethers.constants.HashZero, 1)).to.be.revertedWith('not reporter');
    await expect(ddos.connect(reporter).reportHash(ethers.constants.HashZero, 3)).to.emit(ddos, 'Report');
    const rep = await ddos.getReport(ethers.constants.HashZero);
    expect(rep.count).to.eq(3);
    expect(rep.lastSeen).to.be.gt(0);
  });
});