import {spawn} from 'node:child_process';
import {EventEmitter} from 'node:events';
import {PassThrough} from 'node:stream';
import {runNodeTests} from './core.mjs';
import {runCommand,runManagedCommand,runManagedNodeTask} from './commands.mjs';
import path from 'node:path';

// The same already-approved jobs, using a bundled Windows lifetime supervisor.
export function windowsRunners(supervisor) {
  if(!path.isAbsolute(supervisor))throw Error('Task supervisor path must be absolute.');
  const spawnChild=(executable,args,options)=>{
    if(process.platform!=='win32'||options.shell||!Array.isArray(args))throw Error('Windows task supervisor unavailable; nothing was started.');
    const actual=spawn(supervisor,[executable,...args],{...options,stdio:['pipe','pipe','pipe']});
    actual.stdin.on('error',()=>{});
    const child=new EventEmitter();child.stdout=new PassThrough();child.stderr=new PassThrough();
    let fallback, header=Buffer.alloc(0), pidReady=false, malformed=false;
    child.kill=()=>{
      if(actual.exitCode!==null||actual.signalCode!==null)return false;
      actual.stdin.end();
      fallback??=setTimeout(()=>actual.kill(),2000).unref();
      return true;
    };
    actual.stdout.on('data',data=>{
      if(malformed)return;
      if(pidReady){child.stdout.write(data);return;}
      header=Buffer.concat([header,data]);
      const end=header.indexOf(10);
      if((end===-1&&header.length>48)||end>48){malformed=true;child.kill();return;}
      if(end<0)return;
      const match=header.subarray(0,end).toString('ascii').match(/^PCBRIDGE_PID:([1-9][0-9]{0,9})\r?$/);
      if(!match){malformed=true;child.kill();return;}
      child.pid=Number(match[1]);pidReady=true;child.emit('spawn');
      child.stdout.write(header.subarray(end+1));header=Buffer.alloc(0);
    });
    actual.stderr.on('data',d=>child.stderr.write(d));
    actual.on('error',e=>child.emit('error',e));
    actual.once('close',code=>{
      clearTimeout(fallback);
      child.stdout.end();child.stderr.end();
      child.emit('close',malformed || (!pidReady&&code===0) ? 121 : code);
    });
    return child;
  };
  return {runner:o=>runNodeTests({...o,spawnChild}),taskRunner:o=>runManagedNodeTask({...o,spawnChild}),commandRunner:o=>runCommand({...o,spawnChild}),processRunner:o=>runManagedCommand({...o,spawnChild})};
}
