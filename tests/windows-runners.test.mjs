import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,realpath,rm,writeFile} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {windowsRunners} from '../src/windows-runners.mjs';

const supervisor=path.resolve('release','standalone','pcbridge-task-supervisor.exe');
const runners=windowsRunners(supervisor);
const settings={skip:process.platform!=='win32'};
async function workspace(t){
  const root=await realpath(await mkdtemp(path.join(os.tmpdir(),'bridge runner with spaces-')));
  t.after(()=>rm(root,{force:true,recursive:true}));
  return root;
}
test('bundled supervisor serves all existing ordinary execution paths',settings, async t=>{
  const cwd=await workspace(t),nodeExecutable=process.execPath;
  const task=path.join(cwd,'local snack.mjs');
  await writeFile(task,"console.log('approved task')\n");
  const project=await runners.taskRunner({root:cwd,task,nodeExecutable});
  assert.equal(project.exit_code,0,JSON.stringify(project));
  assert.match(project.stdout_tail,/approved task/);
  const suite=path.join(cwd,'local.test.mjs');
  await writeFile(suite,"import test from 'node:test';test('approved check',()=>{});\n");
  const checked=await runners.runner({root:cwd,task:suite,nodeExecutable});
  assert.equal(checked.exit_code,0,JSON.stringify(checked));assert.match(checked.stdout,/approved check/);
  for(const [shell,command,want] of [
    ['node',"console.log('teal — 27')",'teal — 27'],
    ['cmd','echo bridge-check','bridge-check'],
    ['powershell',"Write-Output 'silver — 28'",'silver — 28']
  ]){
    const r=await runners.commandRunner({cwd,nodeExecutable,shell,command});
    assert.equal(r.exit_code,0,JSON.stringify(r));assert.ok(r.stdout.includes(want),JSON.stringify(r));
  }
  let pid;
  const r=await runners.processRunner({cwd,nodeExecutable,shell:'node',command:"console.log('pid='+process.pid)",onStart:i=>{pid=i.pid;}});
  assert.equal(r.exit_code,0,JSON.stringify(r));assert.ok(pid>0);assert.match(r.stdout_tail,new RegExp('pid='+pid+'\\b'));
  const missing=windowsRunners(path.join(cwd,'not-installed.exe'));
  await assert.rejects(missing.commandRunner({cwd,nodeExecutable,shell:'node',command:"console.log('must not run')"}),/ENOENT/);
});
test('cancelling a managed process also stops its descendant',settings,async t=>{
  const cwd=await workspace(t),ctl=new AbortController();
  let pid;
  const r=await runners.processRunner({cwd,signal:ctl.signal,shell:'node',max_runtime_seconds:10,
    command:`const p=require('node:child_process').spawn(process.execPath,['-e','setInterval(()=>{},100)'],{stdio:'ignore'});console.log('CHILD='+p.pid);setInterval(()=>{},100);`,
    onOutput:o=>{const m=o.stdout_tail.match(/CHILD=(\d+)/);if(m&&!pid){pid=Number(m[1]);ctl.abort();}}});
  assert.ok(pid,JSON.stringify(r));assert.match(r.stopped,/Cancelled/);
  for(let i=0;i<30;i++){
    try{process.kill(pid,0);}catch(e){if(e.code==='ESRCH')return;throw e;}
    await new Promise(res=>setTimeout(res,50));
  }
  assert.fail('Descendant was still alive after cancellation');
});
