# SenyapPay — Private Payments on BNB Chain

**BNB Chain Privacy Hackathon · Privacy Pools track ($2,500)**

Senyap (Indonesian: *quiet*) lets you pay without linking your main wallet to the recipient. Deposit a fixed **0.01 tBNB** into a shielded pool with a secret commitment note; withdraw later to a fresh address. Anyone can relay the withdrawal, so the recipient wallet needs no gas and no funding trail from the depositor.

## Live on BNB Chain Testnet (chain 97)
- Pool: `0xFb888aB56AA9ba8E030bba8d324855b243D7715d`
- Deposit proof: `0x81297b5bc662fac8b5d9ec44977ccacafdd57c14387ecdbb316bb850cb79eb44`
- Withdraw proof: `0xf62a8af3b4eb2d230bcba0e2cb876440e886990532269db521b35bd7cf0d4f3f` (fresh recipient received exactly 0.01 tBNB)
- Double-spend verified blocked on-chain (nullifier hash reuse reverts)

## How it works
1. Browser generates `secret` + `nullifier` locally; note file stays with the user.
2. `commitment = keccak256(secret, nullifier)`; deposit exactly the fixed denomination.
3. Withdraw reveals the note; pool checks commitment exists + nullifier unused, pays recipient, burns nullifier.
4. Fixed denomination means every deposit/withdrawal looks identical — the anonymity set grows with every user.

## Honest limitations & roadmap
v1 is a hackathon prototype: withdrawal reveals the note preimage, so a determined observer can link a withdrawal to its commitment (not to a person, if a relayer + fresh recipient are used). Roadmap: Circom/Groth16 ZK proofs (prove note ownership without revealing it), Merkle-tree anonymity set, multi-denomination + BEP-20 stablecoin pools, relayer network with fees, compliance viewing keys (selective disclosure).

## Run
```bash
npm install
node scripts/compile.js      # compile SenyapPool.sol
node scripts/deploy-test.js  # deploy + deposit + withdraw + double-spend test (BSC testnet)
# open web/index.html in a browser with a BSC-testnet wallet
```
