const {ethers}=require('ethers'),fs=require('fs');
(async()=>{
 const provider=new ethers.JsonRpcProvider('https://data-seed-prebsc-1-s1.binance.org:8545');
 const key=JSON.parse(fs.readFileSync(process.env.HOME+'/.config/burner/qms-wallet.json','utf8')).private_key;
 const wallet=new ethers.Wallet(key,provider);
 const art=JSON.parse(fs.readFileSync(__dirname+'/../web/abi.json','utf8'));
 const factory=new ethers.ContractFactory(art.abi,art.bytecode,wallet);
 const pool=await factory.deploy(); await pool.waitForDeployment();
 const addr=await pool.getAddress(); console.log('POOL',addr);
 const secret=ethers.hexlify(ethers.randomBytes(32)), nullifier=ethers.hexlify(ethers.randomBytes(32));
 const commitment=ethers.solidityPackedKeccak256(['bytes32','bytes32'],[secret,nullifier]);
 let tx=await pool.deposit(commitment,{value:ethers.parseEther('0.01')}); console.log('DEPOSIT_TX',(await tx.wait()).hash);
 const recipient=ethers.Wallet.createRandom().address;
 tx=await pool.withdraw(secret,nullifier,recipient); console.log('WITHDRAW_TX',(await tx.wait()).hash,'RECIPIENT',recipient);
 console.log('RECIP_BAL',ethers.formatEther(await provider.getBalance(recipient)));
 try{ await pool.withdraw.staticCall(secret,nullifier,recipient); console.log('DOUBLE_SPEND','NOT_BLOCKED'); }
 catch(e){ console.log('DOUBLE_SPEND','BLOCKED'); }
 fs.writeFileSync(__dirname+'/../docs/deployment.json',JSON.stringify({network:'BNB Chain Testnet',chainId:97,pool:addr,denomination:'0.01 tBNB',explorer:'https://testnet.bscscan.com/address/'+addr},null,2));
})();
