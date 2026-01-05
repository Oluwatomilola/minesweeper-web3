const hre = require("hardhat");

async function main() {
  console.log("Deploying Minesweeper contract...");

  const Minesweeper = await hre.ethers.getContractFactory("Minesweeper");
  const minesweeper = await Minesweeper.deploy();

  await minesweeper.waitForDeployment();

  const address = await minesweeper.getAddress();
  console.log(`Minesweeper deployed to: ${address}`);
  
  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    address: address,
    network: hre.network.name,
    deployer: (await hre.ethers.getSigners())[0].address,
    timestamp: new Date().toISOString()
  };
  
  fs.writeFileSync(
    `deployment-${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("Deployment info saved to deployment-" + hre.network.name + ".json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
