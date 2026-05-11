/**
 * Q5 Protocol contract addresses.
 * Currently on Base Sepolia testnet — not yet deployed to mainnet.
 * Replace with real addresses once mainnet deployment is complete.
 */

export const CONTRACTS = {
  BaseVault:        "0x0000000000000000000000000000000000000001",
  StrategyRegistry: "0x0000000000000000000000000000000000000002",
  GovernanceToken:  "0x0000000000000000000000000000000000000003",
  DAOVoting:        "0x0000000000000000000000000000000000000004",
} as const;

export const CHAIN_NAME = "Base Sepolia";
export const IS_TESTNET = true;
