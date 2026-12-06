import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {once} from 'node:events';
import {BridgeCore} from '../src/core.mjs';
import {makeMcpApp} from '../src/mcp.mjs';

test('Files Preview starts paused, rejects execution and advertises only file tools',async t=>{
  const root=await realpath(await mkdtemp(path.join(os.tmpdir(),'pcbridge-files-preview-')));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const dataDir=path.join(root,'state'),workspaceDir=path.join(root,'shared');
  const core=await new BridgeCore({dataDir,workspaceDir,filesPreview:true}).init();
  assert.equal(core.status().access_enabled,false);
  assert.equal(core.status().access_mode,'read_only');
  assert.equal(core.status().project_task_execution_available,false);
  await assert.rejects(core.enable('full'),/Files Preview/);
  await core.enable('files_only');
  for (const kind of ['command','process','test','project_task']) {
    await assert.rejects(core.submit(kind,{}),/execution is unavailable/i);
  }
  const job=await core.submit('write',{project_id:core.workspaceProjectId,path:'dummy.txt',content:'fixture',expected_sha256:null,request_key:'write-fixture'},{wait:true});
  assert.equal(job.state,'succeeded');
  assert.equal((await core.read(core.workspaceProjectId,'dummy.txt')).content,'fixture');
  core.chaffProtected={latched:false};
  const token='fixture-token';
  const server=makeMcpApp(core,{token}).listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/mcp',{method:'POST',headers:{authorization:'Bearer '+token,accept:'application/json, text/event-stream','content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list',params:{}})});
  const raw=await response.text();
  assert.equal(response.status,200,raw);
  const line=raw.split(/\r?\n/).find(s=>s.startsWith('data:'));
  const tools=(JSON.parse(line?line.slice(5):raw)).result.tools;
  assert.deepEqual(tools.map(x=>x.name).sort(),['bridge_status','bridge_verify','bridge_list_files','bridge_read_file','bridge_write_file','bridge_propose_write','bridge_get_job','bridge_cancel_job'].sort());
  await core.pause();
  assert.throws(()=>core.checkAccess(),/paused/i);
  const fp=path.join(dataDir,'workspace-state.json');
  const state=JSON.parse(await readFile(fp,'utf8'));Object.assign(state,{access_mode:'full',trusted_access:true,full_access_acknowledged:true});
  await writeFile(fp,JSON.stringify(state));
  const restored=await new BridgeCore({dataDir,workspaceDir,filesPreview:true}).init();
  assert.equal(restored.status().access_mode,'read_only');
  assert.equal(restored.status().access_enabled,false);
});