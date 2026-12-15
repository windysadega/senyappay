const solc=require('solc'),fs=require('fs');
const src=fs.readFileSync(__dirname+'/../contracts/SenyapPool.sol','utf8');
const out=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources:{'SenyapPool.sol':{content:src}},settings:{outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}})));
if(out.errors) out.errors.forEach(e=>console.log(e.severity,e.formattedMessage));
const c=out.contracts['SenyapPool.sol'].SenyapPool;
fs.writeFileSync(__dirname+'/../web/abi.json',JSON.stringify({abi:c.abi,bytecode:'0x'+c.evm.bytecode.object},null,2));
console.log('compiled bytecode bytes',(c.evm.bytecode.object.length/2));
