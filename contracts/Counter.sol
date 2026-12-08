// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @notice Minimal sample contract for ME Workbench demos.
/// Write a value, then read it back and assert on the result.
contract Counter {
    uint256 private value;

    event ValueSet(uint256 indexed value);

    function set(uint256 next) external {
        value = next;
        emit ValueSet(next);
    }

    function get() external view returns (uint256) {
        return value;
    }
}
