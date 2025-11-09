require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
require('@nomicfoundation/hardhat-toolbox');

module.exports = {
  solidity: '0.8.21',
  networks: {
    localhost: {
      url: process.env.HARDAHAT_RPC || 'http://127.0.0.1:8545'
    }
  }
};