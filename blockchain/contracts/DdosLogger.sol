// SPDX-License-Identifier: MIT
pragma solidity ^0.8.21;

import "@openzeppelin/contracts/access/Ownable.sol";

contract DdosLogger is Ownable {
    event Report(bytes32 indexed ipHash, uint256 count, uint256 timestamp, address reporter);

    struct Aggregated { uint256 count; uint256 lastSeen; }

    mapping(bytes32 => Aggregated) public reports;
    address public reporter;

    modifier onlyReporter() {
        require(msg.sender == reporter, "not reporter");
        _;
    }

    function setReporter(address _reporter) external onlyOwner {
        require(_reporter != address(0), "invalid");
        reporter = _reporter;
    }

    function reportHash(bytes32 ipHash, uint256 count) external onlyReporter {
        Aggregated storage agg = reports[ipHash];
        agg.count += count;
        agg.lastSeen = block.timestamp;
        emit Report(ipHash, count, block.timestamp, msg.sender);
    }

    function getReport(bytes32 ipHash) external view returns (uint256 count, uint256 lastSeen) {
        Aggregated memory agg = reports[ipHash];
        return (agg.count, agg.lastSeen);
    }
}