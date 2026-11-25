/* Campaign pause QA. Read-only requests and UI navigation; no form submissions. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
require('../site-config.js');
const config=globalThis.BGSiteConfig,base=process.env.BASE_URL||'http://127.0.0.1:4173';
const output=process.env.QA_OUTPUT||'.codex-work/campaign-off/local';
fs.mkdirSync(output,{recursive:true});
const forbidden=/14[,.]90|Novembro é o mês|November is the month|inscrição grátis|no joining fee/i;
(async()=>{
 const results=[],failures=[];
 for(const [route,target] of [['/campanha','/'],['/en/campaign','/en/']]){
  const response=await fetch(base+route,{redirect:'manual'});
  assert.equal(response.status,302,route);assert.equal(new URL(response.headers.get('location'),base).pathname,target);
 }
 for(const route of ['/campanha.dc.html','/campanha/index.html','/en/campaign/index.html','/localized-pages/pt/campanha.html','/localized-pages/en/campanha.html']){
  const response=await fetch(base+route);assert.equal(response.status,200,route);const html=await response.text();
  assert.ok(!forbidden.test(html),route);assert.ok(html.includes('noindex,follow'),route);
 }
 const sitemap=await(await fetch(base+'/sitemap.xml')).text();assert.ok(!/\/(?:campanha|en\/campaign)</.test(sitemap));
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  for(const width of [390,430,768,820,834,1024,1440]){
   const pages=width===390?Object.keys(config.pages).filter(p=>p!=='/campanha'):['/','/unidades','/unidade-valongo','/unidade-famalicao','/inscricao','/trabalhe-connosco','/franchising','/contactos','/faq'];
   for(const en of [false,true]){
    const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<=1024,isMobile:width<=1024});
    for(let offset=0;offset<pages.length;offset+=2)await Promise.all(pages.slice(offset,offset+2).map(async pt=>{
     const route=en?config.pages[pt].en:pt,page=await context.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
     page.on('response',r=>{if(r.url().startsWith(base+'/')&&r.status()>=400)errors.push(r.status()+' '+r.url())});
     try{
      const response=await page.goto(base+route+(pt==='/'?'?popup=1':''),{waitUntil:'networkidle'});assert.equal(response.status(),200);
      await page.locator('footer').waitFor();
      if(pt==='/')await page.waitForTimeout(2200); // Includes the old automatic-popup delay.
      assert.equal(await page.locator('#bestgym-campaign-popup-v2').count(),0);
      assert.equal(await page.locator('[data-campaign-placement], [data-campaign-field], [data-campaign-cta]').count(),0);
      assert.equal(await page.locator('a[href="/campanha"],a[href="/en/campaign"]').count(),0);
      assert.ok(!forbidden.test(await page.locator('body').innerText()));
      assert.equal(await page.locator('.bless-credit').count(),0);
      assert.equal(await page.locator('html').getAttribute('data-campaign-active'),'false');
      const data=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:getComputedStyle(document.body).overflowY,
       broken:[...document.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src')).map(i=>i.src),
       main:document.querySelector('main h1')?.textContent,top:document.querySelector('main section')?.getBoundingClientRect().top}));
      assert.ok(data.main);assert.ok(data.scroll<=data.width+1,'horizontal overflow');assert.notEqual(data.overflow,'hidden');assert.deepEqual(data.broken,[]);
      assert.ok((await page.locator('link[rel=icon]').getAttribute('href')).includes('favicon-best-gym-square-v1.png'));
      if(pt==='/'){
       assert.ok(data.top<=160,'blank gap before Hero');
       assert.ok(await page.locator('[data-hero-slide]').evaluateAll(slides=>slides.filter(s=>getComputedStyle(s).visibility!=='hidden'&&Number(getComputedStyle(s).opacity)>0).length)<=1);
       await page.locator('[data-bg-menu-trigger]').click();await page.locator('[data-bg-drawernav]').waitFor({state:'visible'});
       assert.equal(await page.locator('a[href="/campanha"],a[href="/en/campaign"]').count(),0);
       const nav=await page.locator('[data-bg-drawernav]').innerText();assert.match(nav,en?/Work With Us/i:/Trabalhe Connosco/i);
       assert.ok(!forbidden.test(nav));await page.keyboard.press('Escape');
       if([390,834,1440].includes(width))await page.screenshot({path:output+'/'+width+'-'+(en?'en':'pt')+'-home.png'});
       if(width===1440&&!en){
        // Simulate a cached, pre-marker shared menu arriving after page load.
        await page.evaluate(()=>{const card=document.createElement('div');card.id='qa-cached-promo';card.innerHTML='<span data-campaign-field="label">Campanha de novembro</span><span data-campaign-field="offer">14,90€</span>';document.body.appendChild(card)});
        await page.waitForFunction(()=>!document.querySelector('#qa-cached-promo'));
       }
      }
      await page.locator('footer').scrollIntoViewIfNeeded();assert.notEqual(await page.evaluate(()=>getComputedStyle(document.body).overflowY),'hidden');
      assert.deepEqual(errors,[]);results.push({route,width,status:'pass'});
     }catch(e){const failure={route,width,message:e.message,errors};failures.push(failure);console.error(JSON.stringify(failure));}
     finally{await page.close()}
    }));
    await context.close();console.log(JSON.stringify({width,en,passed:results.length,failed:failures.length}));
   }
  }
 }finally{await browser.close()}
 fs.writeFileSync(output+'/results.json',JSON.stringify({base,results,failures,formSubmissions:0},null,2));
 console.log(JSON.stringify({passed:results.length,failures}));if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
