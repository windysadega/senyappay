// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title SenyapPool — fixed-denomination shielded pool for BNB Chain
/// @notice Deposit a fixed amount with a secret commitment, withdraw later to a
/// fresh address by revealing the note preimage. Anyone (a relayer) may submit
/// the withdrawal; funds always go to the chosen recipient, so the recipient
/// wallet never needs gas or a funding trail from the depositor.
/// Privacy model (v1 prototype): fixed denomination + commitment/nullifier
/// notes + relayer withdrawals. Roadmap: replace preimage reveal with a ZK
/// proof (Circom/Groth16) so the commitment itself is never linked.
contract SenyapPool {
    uint256 public constant DENOMINATION = 0.01 ether; // 0.01 tBNB on testnet
    mapping(bytes32 => bool) public commitments;
    mapping(bytes32 => bool) public nullifierHashes;
    uint256 public depositCount;
    bool private locked;

    event Deposit(bytes32 indexed commitment, uint256 leafIndex, uint256 timestamp);
    event Withdrawal(address indexed recipient, bytes32 nullifierHash, uint256 timestamp);

    modifier nonReentrant() { require(!locked, "reentrant"); locked = true; _; locked = false; }

    function deposit(bytes32 commitment) external payable nonReentrant {
        require(msg.value == DENOMINATION, "exact denomination only");
        require(commitment != bytes32(0), "empty commitment");
        require(!commitments[commitment], "commitment already used");
        commitments[commitment] = true;
        emit Deposit(commitment, depositCount++, block.timestamp);
    }

    /// @param secret note secret (bytes32), @param nullifier note nullifier (bytes32)
    /// commitment = keccak256(abi.encodePacked(secret, nullifier))
    function withdraw(bytes32 secret, bytes32 nullifier, address payable recipient) external nonReentrant {
        require(recipient != address(0), "zero recipient");
        bytes32 commitment = keccak256(abi.encodePacked(secret, nullifier));
        require(commitments[commitment], "unknown note");
        bytes32 nullifierHash = keccak256(abi.encodePacked(nullifier));
        require(!nullifierHashes[nullifierHash], "note already spent");
        nullifierHashes[nullifierHash] = true;
        commitments[commitment] = false;
        (bool ok, ) = recipient.call{value: DENOMINATION}("");
        require(ok, "transfer failed");
        emit Withdrawal(recipient, nullifierHash, block.timestamp);
    }

    function poolBalance() external view returns (uint256) { return address(this).balance; }
}
