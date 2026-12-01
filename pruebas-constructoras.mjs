import assert from 'node:assert/strict';
const base=process.argv[2]||'http://127.0.0.1:8082';
async function req(path,token,method='GET',body,status=200) {
 const res=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});
 assert.equal(res.status,status,path+' '+await (res.status!==status?res.text():Promise.resolve('')));
 return res.status===200?res.json():null;
}
const login=(email)=>req('/api/auth/login',null,'POST',{tenantId:1,email,password:'SigoCP2026!'});
const admin=await login('admin@sigocp.demo');
const worker=await login('empleado@sigocp.demo');
await req('/api/workspaces',null,'GET',null,401);
await req('/api/workspaces',worker.accessToken,'GET',null,403);
const original=await req('/api/workspaces',admin.accessToken);assert.equal(original.length,1);
const body={nombreEmpresa:'Constructora de prueba',identificadorFiscal:'DEMO-'+Date.now(),tipoPlan:'BASICO'};
await req('/api/workspaces',worker.accessToken,'POST',body,403);
const created=await req('/api/workspaces',admin.accessToken,'POST',body);
assert.notEqual(created.tenantId,1);assert.equal(created.rol,'ADMIN_TENANT');
const list=await req('/api/workspaces',created.accessToken);assert.equal(list.length,2);
assert.equal((await req('/api/obras',created.accessToken)).length,0);
await req('/api/tenants/1',created.accessToken,'GET',null,403);
await req('/api/workspaces',admin.accessToken,'POST',body,409);
const switched=await req('/api/workspaces/1/switch',created.accessToken,'POST');assert.equal(switched.tenantId,1);
await req('/api/workspaces/999999/switch',admin.accessToken,'POST',null,403);
const unrelated=await fetch(base+'/api/tenants',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,identificadorFiscal:body.identificadorFiscal+'-other'})});
assert.equal(unrelated.status,201);const other=await unrelated.json();
await req(`/api/workspaces/${other.id}/switch`,admin.accessToken,'POST',null,403);
const again=await req(`/api/workspaces/${created.tenantId}/switch`,admin.accessToken,'POST');assert.equal(again.tenantId,created.tenantId);
console.log('OK: creación, selector, cambio y regreso; aislamiento, duplicados y permisos.');
