// This setup uses Hardhat Ignition to manage smart contract deployments.
// Learn more about it at https://hardhat.org/ignition

import { parseEther } from "viem";

const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("LotteryModule", (m: any) => {
  // Деплой контракту Lottery
  const lottery = m.contract("Lottery");

  return { lottery };
});
