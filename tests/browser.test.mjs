import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from '@playwright/test';
import { programs, runProgram, source } from '../app/programs.ts';

const url=process.env.TEST_URL||'http://localhost:3000';
const chapters=['Introduction to arrays','Single-dimensional arrays','Two-dimensional arrays','Introduction to matrices','What is a sparse matrix','Advantages and applications','Conclusion'];

test('classroom layouts, program workspaces and notes download',{timeout:90000},async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  t.after(()=>browser.close());
  const context=await browser.newContext({viewport:{width:1280,height:720},permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'});
  const page=await context.newPage();
  const button=name=>page.getByRole('button',{name,exact:true});
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  async function fits() {
    for (const [width,height] of [[1280,720],[1920,1080]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const measured=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight}));
      assert.ok(measured.w<=width+1&&measured.h<=height+1,JSON.stringify({width,height,measured}));
    }
  }
  await fits();
  for(const [index,chapter] of chapters.entries()){
    await button('Chapters').click();
    await page.locator('.chapter-list').getByRole('button',{name:new RegExp(chapter,'i')}).click();
    await fits();
    const program=index===1?programs[0]:index===2?programs[1]:index===4?programs[2]:undefined;
    if(!program) continue;
    if(index===4){
      await expect(page.getByRole('heading',{name:'The matrix is sparse',exact:true})).toBeVisible();
      await button('Complete instantly').click();
      await expect(page.getByRole('heading',{name:'The matrix is sparse',exact:true})).toBeVisible();
    }
    await button('C program').click();
    const input=page.getByRole('textbox',{name:'Input',exact:true});
    await expect(input).toHaveValue(program.example);
    await button('Generate Output').click();
    const output=page.locator('.console-output:visible');
    assert.equal(await output.textContent(),runProgram(program,program.example));
    assert.equal(await button('Next output page').count(),0);
    assert.ok(await output.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop<=1));
    await fits();
    const custom=program.kind==='list'?'2 -4 7':'1 2 -4 7';
    await input.fill(custom);
    await button('Generate Output').click();
    assert.equal(await output.textContent(),runProgram(program,custom));
    await input.fill('99 0');
    await button('Generate Output').click();
    await expect(page.locator('.program-error:visible')).toContainText('dimensions');
    await button('Reset').click();
    await expect(input).toHaveValue(program.example);
    const code=page.locator('.source-code:visible');
    assert.equal(await code.textContent(),source(program));
    assert.equal(await button('Next code page').count(),0);
    assert.equal(await code.evaluate(el=>el.scrollTop),0);
    await button('Copy Code').click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),source(program));
    await button('Back to lesson').click();
  }
  for(const [index,program] of [[4,programs[2]],[1,programs[0]],[2,programs[1]]]){
    await button('Chapters').click();
    await page.locator('.chapter-list').getByRole('button',{name:new RegExp(chapters[index],'i')}).click();
    await button('C program').click();
    await expect(page.getByRole('heading',{name:program.title,exact:true})).toBeVisible();
    await expect(page.getByRole('textbox',{name:'Input',exact:true})).toHaveValue(program.example);
    await expect(page.locator('.console-output:visible')).toHaveText('Ready to run.');
    await button('Back to lesson').click();
  }
  await page.goto(new URL('/notes/',url).href);
  await expect(page.getByRole('button',{name:'Copy C program'})).toHaveCount(3);
  assert.deepEqual(await page.locator('.notes-program .notes-code code').allTextContents(),programs.map(program=>program.code));
  const pdf=await page.request.get(new URL('/Sparse_Matrix_and_its_Representations_Using_Arrays.pdf',url).href);
  assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-');
});
