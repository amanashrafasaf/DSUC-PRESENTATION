import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { example, tripletArray, triplets, reconstruct, storage, resize, edit, reshape, swap, zeros, coordinateRows } from '../app/math.ts';
import { programs, runProgram, source } from '../app/programs.ts';
import { publicWebsite } from '../app/public-links.ts';

test('array swaps, rectangular resize, negative edits and reshape',()=>{
  assert.deepEqual(swap([1,2,3],0,2),[3,2,1]);
  assert.deepEqual(resize([[2,-5]],3,1),[[2],[0],[0]]);
  assert.deepEqual(reshape([1,2,3,4,5,6],3),[[1,2,3],[4,5,6]]);
  assert.deepEqual(edit([[4,0],[0,2]],2,-22),[[4,0],[-22,2]]);
});

test('triplet layouts match the reference sample and retain negative values',()=>{
  assert.deepEqual(tripletArray(example),[[4,5,6],[0,2,3],[0,4,4],[1,2,5],[1,3,7],[3,1,2],[3,2,6]]);
  assert.deepEqual(coordinateRows(triplets(example)),[[0,0,1,1,3,3],[2,4,2,3,1,2],[3,4,5,7,2,6]]);
  assert.deepEqual(triplets(example,2),[]);
  assert.deepEqual(triplets(example,3),[[0,2,3]]);
  assert.deepEqual(tripletArray(zeros(2,3)),[[2,3,0]]);
  assert.deepEqual(tripletArray([[3,1],[-2,6]]),[[2,2,4],[0,0,3],[0,1,1],[1,0,-2],[1,1,6]]);
});

test('reconstruction round trips dense, zero and rectangular matrices',()=>{
  for(const m of [example,zeros(5,8),[[-4]],[[1,2,3],[4,5,6]],[[0],[2],[0],[-3]]]){
    assert.deepEqual(reconstruct(tripletArray(m)),m);
    assert.deepEqual(reconstruct(tripletArray(m),0),zeros(m.length,m[0].length));
  }
  assert.deepEqual(reconstruct(tripletArray(example),1),[[0,0,3,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]]);
});

test('storage formulas distinguish dense, headerless and header variants',()=>{
  assert.deepEqual(storage(4,5,6),[80,72,84]);
  assert.deepEqual(storage(3,3,9),[36,108,120]);
  assert.deepEqual(storage(4,5,0,2),[40,0,6]);
});

test('sharing uses a configured public URL only',()=>{
  assert.equal(publicWebsite('https://dsuc-presentation.vercel.app/notes/'),'https://dsuc-presentation.vercel.app/');
  for(const value of ['', 'http://localhost:3000/', 'https://127.0.0.1/', 'https://demo.test/', 'https://a:b@website.org/']){
    assert.equal(publicWebsite(value),null);
  }
});

test('all seven programs compile and match the simulation byte for byte',async()=>{
  const output=await mkdtemp(join(tmpdir(),'beyond-zero-c-'));
  const inputs=[
    ['0','4'],['1 -9','4 -2 0 2 8'],['2 2 -9 0 4 1','1 4 0 0 0 0'],['1 3 7 -2 4'],
    ['2 2 0 -9 0 4','1 3 0 0 0','1 2 2 3'],
    ['2 2 -5 0 0 7','2 2 0 0 0 0','2 2 1 2 3 4',`8 8 ${Array(64).fill(3).join(' ')}`],
    ['10 10 0','2 2 4']
  ];
  try {
    for(const [index,program] of programs.entries()){
      const file=join(output,'demo.c'),exe=join(output,'demo');
      await writeFile(file,source(program));
      const compile=spawnSync('cc',['-std=c11','-Wall','-Wextra','-Werror',file,'-o',exe],{encoding:'utf8'});
      assert.equal(compile.status,0,compile.stderr);
      for(const input of [program.example,...inputs[index]]){
        const run=spawnSync(exe,{input,encoding:'utf8'});
        assert.equal(run.status,0);
        assert.equal(run.stdout,runProgram(program,input));
      }
      assert.throws(()=>runProgram(program,''));
      assert.throws(()=>runProgram(program,'1.5'));
    }
    assert.throws(()=>runProgram(programs[1],'4 3 2'),/4 integers/);
    assert.throws(()=>runProgram(programs[5],'9 8'),/Rows/);
    assert.throws(()=>runProgram(programs[6],'2 2 5'),/Non-zero entries/);
  } finally {await rm(output,{recursive:true,force:true});}
});
