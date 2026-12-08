import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { example, scan, tripletArray, triplets, reconstruct, csr, storage, resize, transpose, edit, reshape, swap, zeros, cProgram, cTrace } from '../app/math.ts';

test('array operations, rectangular resize, negative edits and transpose',()=>{
  assert.deepEqual(swap([1,2,3],0,2),[3,2,1]);
  assert.deepEqual(resize([[2,-5]],3,1),[[2],[0],[0]]);
  assert.deepEqual(transpose([[1,-7,3],[4,5,6]]),[[1,4],[-7,5],[3,6]]);
  assert.deepEqual(reshape([1,2,3,4,5,6],3),[[1,2,3],[4,5,6]]);
  assert.deepEqual(edit([[4,0],[0,2]],2,-22),[[4,0],[-22,2]]);
});
test('triplets are scanned in row-major order, including negative cells',()=>{
  assert.deepEqual(tripletArray(example),[[4,5,4],[0,2,5],[1,4,8],[2,0,2],[2,3,-3]]);
  assert.deepEqual(triplets(example,2),[]);
  assert.deepEqual(triplets(example,3),[[0,2,5]]);
  assert.deepEqual(tripletArray(zeros(2,3)),[[2,3,0]]);
  assert.deepEqual(tripletArray([[3,1],[-2,6]]),[[2,2,4],[0,0,3],[0,1,1],[1,0,-2],[1,1,6]]);
});
test('reconstruction round trips dense, zero and rectangular matrices',()=>{
  for(const m of [example,zeros(5,8),[[-4]],[[1,2,3],[4,5,6]],[[0],[2],[0],[-3]]]){
    assert.deepEqual(reconstruct(tripletArray(m)),m);
    assert.deepEqual(reconstruct(tripletArray(m),0),zeros(m.length,m[0].length));
  }
  assert.deepEqual(reconstruct(tripletArray(example),1),[[0,0,5,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]]);
});
test('CSR pointers preserve leading, intermediate and trailing empty rows',()=>{
  assert.deepEqual(csr([[0,0],[3,4],[0,0],[0,-5],[0,0]]),{values:[3,4,-5],columns:[0,1,1],pointers:[0,0,2,2,3,3]});
  assert.deepEqual(csr(zeros(3,1)),{values:[],columns:[],pointers:[0,0,0,0]});
});
test('memory formulas cover sparse and dense cases',()=>{
  assert.deepEqual(storage(8,10,8,4),[320,108,96,100]);
  assert.deepEqual(storage(3,3,9,4),[36,120,108,88]);
  assert.deepEqual(storage(4,5,0,2),[40,6,0,10]);
});
test('C trace agrees with conversion and generated programs compile and run',async()=>{
  const output=await mkdtemp(join(tmpdir(),'beyond-zero-c-'));
  try {
    for(const m of [example,zeros(2,3),[[-1,4],[2,5]]]){
      const steps=cTrace(m);
      assert.equal(steps.filter(s=>s.line==='if (a[i]').length,scan(m).length);
      assert.equal(steps.at(-1).processed,scan(m).length);
      assert.equal(steps.at(-1).printed,tripletArray(m).length);
      const source=join(output,'demo.c'),exe=join(output,'demo');
      await writeFile(source,cProgram(m).join('\n'));
      assert.match(await readFile(source,'utf8'),/int triplet/);
      const compile=spawnSync('cc',['-std=c11','-Wall','-Wextra','-Werror',source,'-o',exe],{encoding:'utf8'});
      assert.equal(compile.status,0,compile.stderr);
      assert.equal(spawnSync(exe,{encoding:'utf8'}).stdout.trim(),tripletArray(m).map(row=>row.join(' ')).join('\n'));
    }
  } finally {await rm(output,{recursive:true,force:true});}
});
