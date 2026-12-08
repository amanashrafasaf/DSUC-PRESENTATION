import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from '@playwright/test';
import { sparseProgram, runProgram, source } from '../app/programs.ts';

const url=process.env.TEST_URL||'http://localhost:3000';
const launch={headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']};
const btn=(page,name)=>page.getByRole('button',{name,exact:true});
const chapter=page=>page.locator('section.chapter:visible');
const title=page=>chapter(page).getByRole('heading',{level:1});
const cell=(page,name)=>page.getByRole('textbox',{name,exact:true});
async function go(page,name){
  await btn(page,'Chapters').click();
  await page.getByRole('complementary',{name:'Chapters'}).getByRole('navigation').getByRole('button',{name:new RegExp(name,'i')}).click();
}
async function clickNext(page,count=1){
  for(let i=0;i<count;i++)await btn(page,'Next step').click();
}
async function drag(page,from,to){
  await from.scrollIntoViewIfNeeded();await to.scrollIntoViewIfNeeded();
  const a=await from.boundingBox(),b=await to.boundingBox();
  assert.ok(a&&b);
  await page.mouse.move(a.x+a.width/2,a.y+a.height/2);
  await page.mouse.down();
  await page.mouse.move(a.x+a.width/2+7,a.y+a.height/2,{steps:2});
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:14});
  await page.mouse.up();
  await page.waitForTimeout(75); // Let dnd-kit release its post-drop click suppression.
}

test('seven sections, navigation and classroom interactions', {timeout:120000}, async t=>{
  const browser=await chromium.launch(launch);
  t.after(()=>browser.close());
  const context=await browser.newContext({baseURL:url,viewport:{width:1366,height:768},permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await expect(title(page)).toHaveText('Sparse Matrix and its Representations Using Arrays');
  await expect(page.getByRole('link',{name:'Created by Aman Ashraf Asaf'})).toHaveAttribute('href','https://aman-portfolio-gamma-two.vercel.app');
  await expect(page.getByText(/^Team: Aman · Sreethu/)).toBeVisible();
  await expect(btn(page,'Skip intro')).toBeVisible();
  await btn(page,'Skip intro').click();
  await btn(page,'Replay intro').click();
  await expect(btn(page,'Skip intro')).toBeVisible();
  await btn(page,'Skip intro').click();
  await btn(page,'Begin Experience').click();

  await t.test('introductory drag, keyboard placement, reset, and chapter movement',async()=>{
    await expect(title(page)).toHaveText('Introduction to arrays');
    await expect(chapter(page).getByRole('heading',{name:/An array keeps values/})).toBeVisible();
    await drag(page,btn(page,'10'),btn(page,'Index 0, empty'));
    await expect(btn(page,'Index 0, value 10')).toBeVisible();
    await btn(page,'20').press('Enter');
    await btn(page,'Index 1, empty').press('Enter');
    await expect(btn(page,'Index 1, value 20')).toBeVisible();
    await btn(page,'Show example').click();
    await expect(btn(page,'Index 4, value 50')).toBeVisible();
    await btn(page,'Next chapter').click();
    await expect(title(page)).toHaveText('Single-dimensional arrays');
    await btn(page,'Previous chapter').click();
    await expect(btn(page,'Index 4, value 50')).toBeVisible();
    await btn(page,'Reset demo').click();
    await expect(btn(page,'Index 4, empty')).toBeVisible();
  });

  await t.test('1D edit, drag swap, resize, code synchronization and cursor keys',async()=>{
    await go(page,'Single-dimensional arrays');
    const first=cell(page,'array index 0'),second=cell(page,'array index 1');
    await second.fill('-8');
    await second.press('ArrowLeft');
    await expect(title(page)).toHaveText('Single-dimensional arrays');
    await expect(chapter(page).locator('code:visible').last()).toContainText('a[1] = -8');
    await drag(page,btn(page,'Drag array index 0'),second);
    await expect(first).toHaveValue('-8');
    await expect(second).toHaveValue('10');
    await page.getByLabel('Array size').fill('6');
    await expect(cell(page,'array index 5')).toHaveValue('0');
    await title(page).focus();
    await page.keyboard.press('ArrowRight');
    await expect(title(page)).toHaveText('Two-dimensional arrays');
    await page.keyboard.press('ArrowLeft');
    await expect(first).toHaveValue('-8');
  });

  await t.test('2D layout, coordinates, highlights and loop steps',async()=>{
    await go(page,'Two-dimensional arrays');
    await btn(page,'Two-dimensional grid').click();
    await cell(page,'2D array row 1 column 2').click();
    await expect(chapter(page).locator('code:visible').last()).toContainText('a[1][2] = 60');
    await btn(page,'Highlight row').click();
    await btn(page,'Highlight column').click();
    await title(page).focus();
    await page.keyboard.press('Space');
    await expect(page.getByRole('progressbar',{name:'Step progress'})).toHaveAttribute('value','1');
    await btn(page,'Previous step').click();
    await page.getByRole('spinbutton',{name:'Rows'}).fill('3');
    await expect(cell(page,'2D array row 2 column 2')).toHaveValue('0');
    await drag(page,btn(page,'Drag 2D array row 0 column 0'),cell(page,'2D array row 2 column 2'));
    await expect(cell(page,'2D array row 2 column 2')).toHaveValue('10');
  });

  await t.test('matrix presets and sparsity controls',async()=>{
    await go(page,'Introduction to matrices');
    await btn(page,'Square').click();
    await expect(page.getByRole('spinbutton',{name:'Rows'})).toHaveValue('2');
    await btn(page,'Zero').click();
    await expect(cell(page,'matrix row 1 column 2')).toHaveValue('0');
    await btn(page,'Rectangular').click();
    await page.getByRole('spinbutton',{name:'Columns'}).fill('3');
    await cell(page,'matrix row 1 column 2').fill('-99');
    await cell(page,'matrix row 1 column 2').press('Enter');
    await expect(cell(page,'matrix row 1 column 2')).toHaveValue('-99');
    await btn(page,'Clear matrix').click();
    await expect(cell(page,'matrix row 1 column 2')).toHaveValue('0');
    await go(page,'What is a sparse matrix');
    await expect(chapter(page).getByText('70%',{exact:true})).toBeVisible();
    await btn(page,'sparsity row 0 column 0').click();
    await expect(chapter(page).getByText('65%',{exact:true})).toBeVisible();
    await btn(page,'Edit values').click();
    await cell(page,'sparsity row 0 column 0').fill('-15');
    await cell(page,'sparsity row 0 column 0').press('Enter');
    await expect(cell(page,'sparsity row 0 column 0')).toHaveValue('-15');
    const slider=page.getByRole('slider',{name:'Zero entries'});
    await slider.press('End');
    await expect(chapter(page).getByText('100%',{exact:true})).toBeVisible();
    await btn(page,'New example').click();
    await btn(page,'Reset matrix').click();
    await expect(slider).toHaveValue('14');
  });

  await t.test('conversion through all layouts, zero and negative matrices',async()=>{
    await go(page,'Sparse matrix representation using arrays');
    await btn(page,'Convert').click();
    const rows=chapter(page).locator('table:visible tbody tr');
    await expect(btn(page,'Next step')).toBeInViewport();
    await clickNext(page,3);
    await expect(rows.first().locator('td')).toHaveText(['0','2','3']);
    await expect(chapter(page).locator('.flight-value')).toHaveText(['0','2','3']);
    await btn(page,'Previous step').click();
    await expect(rows).toHaveCount(0);
    await expect(chapter(page).locator('.flight-value')).toHaveCount(0);
    await btn(page,'Play').click();
    await btn(page,'Pause').click();
    await page.getByRole('slider',{name:'Conversion speed'}).press('End');
    await btn(page,'Complete instantly').click();
    await expect(rows).toHaveCount(6);
    await btn(page,'Reference layout').click();
    await expect(chapter(page).locator('.coordinate-arrays>div').nth(1).locator('span')).toHaveText(['2','4','2','3','1','2']);
    await btn(page,'With header').click();
    await expect(rows.first().locator('td')).toHaveText(['4','5','6']);
    await page.getByRole('spinbutton',{name:'Rows'}).fill('1');
    await page.getByRole('spinbutton',{name:'Columns'}).fill('1');
    await btn(page,'Complete instantly').click();
    await expect(rows.first().locator('td')).toHaveText(['1','1','0']);
    await cell(page,'source row 0 column 0').fill('-7');
    await btn(page,'Complete instantly').click();
    await expect(rows.last().locator('td')).toHaveText(['0','0','-7']);
    await btn(page,'Restart steps').click();
    await expect(rows).toHaveCount(1);
  });

  await t.test('practice feedback, keyboard input, hints and reconstruction',async()=>{
    await btn(page,'Practice').click();
    await btn(page,'practice row 0 column 2').click();
    await expect(chapter(page).locator('.status:visible')).toContainText('Selected a[0][2]');
    const rowTokens=chapter(page).locator('.token-bank>div:visible').first();
    await drag(page,rowTokens.getByRole('button',{name:'1',exact:true}),btn(page,'Entry 1 row'));
    await expect(chapter(page).locator('.status:visible')).toContainText('Try again');
    await rowTokens.getByRole('button',{name:'0',exact:true}).press('Enter');
    await btn(page,'Entry 1 row').press('Enter');
    await expect(btn(page,'Entry 1 row')).toHaveText('0');
    await btn(page,'Undo').click();
    await expect(btn(page,'Entry 1 row')).toHaveText('+');
    await btn(page,'Hint').click();
    await expect(chapter(page).locator('.status:visible')).toContainText('Hint');
    await btn(page,'Reveal solution').click();
    await expect(chapter(page).locator('.status:visible')).toContainText('Every entry matches');
    await btn(page,'Rebuild').click();
    await clickNext(page,3);
    await expect(chapter(page).getByText('Write 3 at (0, 2)',{exact:true})).toBeVisible();
    await btn(page,'Complete instantly').click();
    await expect(chapter(page).locator('.rebuild p[role=status]')).toContainText('rebuilt matrix matches');
  });

  await t.test('storage lab, quiz, presenter settings and fullscreen',async()=>{
    await go(page,'Implementation, advantages and conclusion');
    await btn(page,'Storage & uses').click();
    for(const bytes of ['80 B','72 B','84 B'])await expect(chapter(page).getByText(bytes,{exact:true})).toBeVisible();
    await btn(page,'Dense example').click();
    await expect(chapter(page).getByText('160 bytes more',{exact:true})).toBeVisible();
    await btn(page,'Audience quiz').click();
    for(const answer of ['2','quiz row 1 column 2','4 × 5','A mostly black image with a few lit pixels','70%']){
      await btn(page,answer).click();await btn(page,'Next question').click();
    }
    await drag(page,btn(page,'(0, 2, 3)'),btn(page,'Match the first non-zero cell'));
    await btn(page,'Next question').click();
    await btn(page,'Ordinary matrix').click();await btn(page,'See score').click();
    await expect(chapter(page).locator('.quiz-score')).toHaveText('7 / 7');
    await btn(page,'Conclusion').click();
    await expect(chapter(page).getByRole('link',{name:'Download Notes'})).toBeVisible();
    await btn(page,'Complete instantly').click();
    await expect(chapter(page).locator('table:visible tbody tr')).toHaveCount(6);
    await btn(page,'Presenter panel').click();
    await page.getByRole('checkbox',{name:'Disable animations'}).check();
    await btn(page,'Close presenter panel').click();
    await btn(page,'Exploration').click();
    await expect(btn(page,'Presentation')).toHaveAttribute('aria-pressed','true');
    await btn(page,'Exit fullscreen').click();
    await btn(page,'Fullscreen').click();await btn(page,'Exit fullscreen').click();
    await title(page).focus();await page.keyboard.press('Home');
    await expect(title(page)).toContainText('Sparse Matrix');
    await page.keyboard.press('End');await expect(title(page)).toContainText('Implementation');
  });
  assert.deepEqual(errors,[]);
});

test('public sharing, study notes, real download, offline and responsive layout',{timeout:60000},async t=>{
  const browser=await chromium.launch(launch);
  t.after(()=>browser.close());
  const context=await browser.newContext({baseURL:url,viewport:{width:1920,height:1080},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();
  await page.goto(url);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await expect(btn(page,'Replay intro')).toBeDisabled();
  await btn(page,'Share presentation').click();
  const share=page.getByRole('complementary',{name:'Share presentation'});
  await expect(share.getByRole('img',{name:/QR code/})).toBeVisible();
  const image=await page.request.get('/presentation-qr.svg');
  assert.equal(image.status(),200);
  const publicURL=await share.locator('.public-url').getAttribute('href');
  assert.ok(publicURL.startsWith('https://')&&!publicURL.includes('localhost'));
  await btn(page,'Copy website link').click();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),publicURL);
  await btn(page,'Close sharing').click();
  await btn(page,'Chapters').click();
  await expect(page.getByRole('complementary',{name:'Chapters'}).getByRole('link',{name:'Download Notes'})).toBeVisible();
  await btn(page,'Close chapters').click();
  await page.getByRole('link',{name:'Study notes',exact:true}).click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(page.getByRole('heading',{level:1})).toHaveText('Sparse Matrix and its Representations Using Arrays');
  await expect(page.locator('.notes-part')).toHaveCount(16);
  await page.getByRole('link',{name:'C implementation',exact:true}).click();
  await expect(page).toHaveURL(/#program$/);
  await page.locator('#c-program').getByRole('button',{name:'Copy C program'}).click();
  assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/int compact/);
  const pdf=await page.request.get('/Sparse_Matrix_and_its_Representations_Using_Arrays.pdf');
  assert.equal(pdf.status(),200);
  assert.match(pdf.headers()['content-type'],/application\/pdf/);
  assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-');
  const download=page.waitForEvent('download');
  await page.getByRole('link',{name:'Download Notes',exact:true}).click();
  assert.equal((await download).suggestedFilename(),'Sparse_Matrix_and_its_Representations_Using_Arrays.pdf');
  for(const width of [1920,1366,390,360]){
    await page.setViewportSize({width,height:width>=1366?768:844});
    await expect.poll(()=>page.evaluate(expected=>innerWidth===expected&&document.documentElement.scrollWidth<=innerWidth,width),{message:`notes overflow at ${width}`}).toBe(true);
  }
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.notes-part')).toHaveCount(16);
  await page.getByRole('link',{name:'Presentation',exact:true}).click();
  await expect(title(page)).toContainText('Sparse Matrix');
  await btn(page,'Begin Experience').click();
  await go(page,'Sparse matrix representation using arrays');
  await btn(page,'Convert').click();
  await btn(page,'Complete instantly').click();
  await expect(chapter(page).locator('table:visible tbody tr')).toHaveCount(6);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});

test('a phone can move a number by touch and open study notes',{timeout:30000},async t=>{
  const browser=await chromium.launch(launch);
  t.after(()=>browser.close());
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(url);
  for(const width of [320,360,390]){
    await page.setViewportSize({width,height:844});
    await page.evaluate(()=>document.fonts.ready);
    const credit=await page.getByRole('link',{name:'Created by Aman Ashraf Asaf'}).boundingBox();
    const controls=await page.locator('.header-actions').boundingBox();
    assert.ok(credit&&controls&&credit.x+credit.width<=controls.x,`Header credit and controls fit at ${width}px`);
  }
  await btn(page,'Begin Experience').tap();
  const first=await btn(page,'10').boundingBox();
  const slot=await btn(page,'Index 0, empty').boundingBox();
  assert.ok(first&&slot);
  const from={x:first.x+first.width/2,y:first.y+first.height/2};
  const to={x:slot.x+slot.width/2,y:slot.y+slot.height/2};
  const cdp=await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});
  for(let step=1;step<=10;step++){
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{
      x:from.x+(to.x-from.x)*step/10,y:from.y+(to.y-from.y)*step/10,
    }]});
  }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  // Chromium suppresses taps briefly after a raw CDP touch drag.
  await page.waitForTimeout(600);
  await expect(btn(page,'Index 0, value 10')).toBeVisible();
  await btn(page,'Chapters').tap();
  await page.getByRole('complementary',{name:'Chapters'}).getByRole('link',{name:'Study notes',exact:true}).tap();
  await expect(page.locator('.notes-title h1')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

const teaching = [
  'Introduction to arrays','Single-dimensional arrays','Two-dimensional arrays',
  'Introduction to matrices','What is a sparse matrix',
  'Sparse matrix representation using arrays','Implementation, advantages and conclusion',
];
const displaySizes = [[1920,1080],[1600,900],[1536,864],[1440,900],[1366,768],[1280,720]];

test('the shared C program runs, validates and copies the displayed source',{timeout:90000},async t=>{
  const browser=await chromium.launch(launch);
  t.after(()=>browser.close());
  const context=await browser.newContext({viewport:{width:1280,height:720},permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'});
  const page=await context.newPage();
  await page.goto(url);
  const program=sparseProgram;
  await go(page,teaching[2]);
  await btn(page,'C program').click();
  await expect(chapter(page).locator('.expanded-program')).toContainText(program.title);
  await go(page,teaching[5]);
  await cell(page,'source row 0 column 0').fill('-5');
  await btn(page,'C program').click();
  const input=page.getByRole('textbox',{name:'Input',exact:true});
  const output=chapter(page).getByLabel('Simulated output');
  await expect(input).toHaveValue(program.example.replace('0 0 3','-5 0 3'));
  await btn(page,'Load Example').click();
  await expect(input).toHaveValue(program.example);
  await btn(page,'Generate Output').click();
  const expected=runProgram(program,program.example).trimEnd().split('\n');
  await expect(output).toHaveText(expected.slice(0,5).join('\n'));
  await btn(page,'Next output page').click();
  await expect(output).toHaveText(expected.slice(5).join('\n'));
  await btn(page,'Previous output page').click();
  const custom='2 2 -5 0 0 7';
  await input.fill(custom);
  await input.press('ArrowLeft');
  await btn(page,'Generate Output').click();
  await expect(output).toHaveText(runProgram(program,custom).trimEnd());
  await input.fill('X');
  await btn(page,'Generate Output').click();
  await expect(chapter(page).getByRole('alert')).toContainText('whole numbers');
  await btn(page,'Reset').click();
  await expect(input).toHaveValue(program.example);
  await expect(output).toHaveText('Ready to run.');
  await btn(page,'Next code page').click();
  await expect(chapter(page).locator('.code-step')).toContainText(program.pages[1][0]);
  await btn(page,'Copy Code').click();
  await expect(chapter(page).getByText('Code copied.',{exact:true})).toBeVisible();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),source(program));
  await btn(page,'Back to lesson').click();
  await expect(chapter(page).locator('.lesson-theory:visible')).toHaveCount(1);
});

test('every teaching view fits all six classroom viewports',{timeout:150000},async t=>{
  const browser=await chromium.launch(launch);
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const failures=[];
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  async function check(name){
    for(const [width,height] of displaySizes){
      await page.setViewportSize({width,height});
      const result=await page.evaluate(async()=>{
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        window.scrollTo(0,0);
        const rect=document.querySelector('.deck-navigation').getBoundingClientRect();
        const stage=document.querySelector('.chapter:not([hidden])').getBoundingClientRect();
        return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,navBottom:rect.bottom,contentBottom:stage.bottom,navTop:rect.top};
      });
      if(result.scrollWidth>width+1||result.scrollHeight>height+1||result.navBottom>height+1||result.contentBottom>result.navTop+1){
        failures.push({name,width,height,...result});
      }
    }
  }
  await check('Opening');
  for(const [index,name] of teaching.entries()){
    await go(page,name);
    const nav=chapter(page).getByRole('navigation',{name:'Chapter views'});
    const views=await nav.getByRole('button').allTextContents();
    await expect(chapter(page).locator('.lesson-theory:visible')).toHaveCount(1);
    for(const view of views){
      await btn(page,view).click();
      await check(`${name} / ${view}`);
    }
    if(views.length)await btn(page,views[0]).click();
    await check(name);
    if(index===2){
      const aligned=await page.locator('.reshape-demo:visible').evaluate(demo=>{
        const [visual,controls]=demo.children;
        const actions=demo.closest('.teaching-section').querySelector('.lesson-actions');
        return Math.abs(visual.getBoundingClientRect().top-controls.getBoundingClientRect().top)<1
          && Math.abs(actions.getBoundingClientRect().right-controls.getBoundingClientRect().right)<1;
      });
      assert.ok(aligned,'The reshape demonstration and its controls align with the chapter grid');
      await page.getByRole('spinbutton',{name:'Rows'}).fill('6');
      await page.getByRole('spinbutton',{name:'Columns'}).fill('8');
      await check('48 values in a sequence');
      await btn(page,'Two-dimensional grid').click();
      await check('6 × 8 array');
    }
    if(index===3||index===5){
      await page.getByRole('spinbutton',{name:'Rows'}).fill('8');
      await page.getByRole('spinbutton',{name:'Columns'}).fill('8');
      if(index===3){
        await check('8 × 8 matrix editor');
        await btn(page,'Next matrix rows page').click();
        await cell(page,'matrix row 7 column 7').fill('-999');
        await expect(cell(page,'matrix row 7 column 7')).toHaveValue('-999');
        await check('Last two rows of an 8 × 8 matrix');
      }
      else{
        await btn(page,'Randomize').click();
        await btn(page,'Complete instantly').click();
        await expect(cell(page,'source row 7 column 7')).toBeVisible();
        await check('8 × 8 conversion with populated output');
        await btn(page,'Reference layout').click();
        await check('8 × 8 reference layout');
        await btn(page,'With header').click();
        await check('8 × 8 triplets with header');
        await btn(page,'Previous matrix rows page').click();
        const previousTriplets=btn(page,'Previous triplets page');
        if(await previousTriplets.count()&&await previousTriplets.isEnabled())await previousTriplets.click();
        await check('8 × 8 with full pages on both sides');
      }
    }
    await btn(page,'C program').click();
    if(index===5)await cell(page,'Input').fill(`8 8\n${Array.from({length:8},()=>Array(8).fill(-999).join(' ')).join('\n')}`);
    await btn(page,'Generate Output').click();
    await check(`${name} / C program`);
    for(let i=1;i<sparseProgram.pages.length;i++){
      await btn(page,'Next code page').click();
      await check(`${name} / Program page ${i+1}`);
    }
  }
  await btn(page,'Exploration').click();
  await expect(btn(page,'Exit fullscreen')).toBeVisible();
  await check('Fullscreen program view');
  assert.deepEqual(failures,[]);
});
