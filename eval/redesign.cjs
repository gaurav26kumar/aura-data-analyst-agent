const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({args:['--no-sandbox']});
  try {
    for (const width of [1440,390]) {
      const page = await browser.newPage({viewport:{width,height:width===390?780:900}, reducedMotion:'reduce'});
      page.setDefaultTimeout(12000);
      await page.context().route('https://cdn.jsdelivr.net/**', route => {
        const name = path.basename(route.request().url());
        return name.startsWith('duckdb-') ? route.fulfill({
          path:path.join(process.cwd(),'node_modules/@duckdb/duckdb-wasm/dist',name),
          headers:{'Access-Control-Allow-Origin':'*'}
        }) : route.abort();
      });
      await page.route('**/api/**', route => route.abort());
      await page.goto(process.env.EVAL_BASE_URL || 'http://localhost:4173');
      const button = name => page.getByRole('button',{name,exact:true});
      const switchView = (label,value) => width < 1024 ? page.getByLabel('Switch view').selectOption(value) : button(label).click();
      await page.locator('.sales-preview').waitFor();
      await page.screenshot({path:'/tmp/landing'+width+'.png'});
      await page.locator('.run-example').click();
      await page.locator('.result-chart svg.recharts-surface').waitFor({timeout:45000});
      assert.match(await page.locator('.result-answer-finding').innerText(),/361,540.22/);
      await page.screenshot({path:'/tmp/answer'+width+'.png'});
      await page.locator('.proof-button').click();
      await page.getByRole('dialog').getByText('Grouped by region').waitFor();
      await page.keyboard.press('Escape');
      if(width===390){
        const toggle=button('Toggle workspace sidebar');
        await toggle.click();
        for(let i=0;i<17;i++){
          await page.keyboard.press('Tab');
          assert.equal(await page.evaluate(()=>!!document.activeElement.closest('main')),false);
        }
        await page.keyboard.press('Escape');
        await page.locator('aside').waitFor({state:'hidden'});
        assert.ok(await toggle.evaluate(el=>el===document.activeElement));
      }
      const model = button('Model');
      await model.click();
      const picker = page.getByRole('dialog', {name:'Select model'});
      await picker.waitFor();
      async function assertPickerFits() {
        assert.ok(await picker.evaluate(el => {
          const {top,right,bottom,left} = el.getBoundingClientRect();
          return top >= 0 && left >= 0 && bottom <= innerHeight + 1 && right <= innerWidth + 1;
        }));
      }
      await assertPickerFits();
      if (width === 390) {
        await page.setViewportSize({width:320,height:280});
        await assertPickerFits();
        await picker.getByRole('button',{name:/Cohere/}).scrollIntoViewIfNeeded();
        await page.setViewportSize({width,height:780});
      }
      await picker.getByRole('button',{name:/Gemini/}).click();
      await picker.waitFor({state:'hidden'});
      await model.getByText('Gemini').waitFor();
      assert.equal(await model.evaluate(el=>document.activeElement===el),true);
      await model.click();
      await page.keyboard.press('Escape');
      await picker.waitFor({state:'hidden'});
      if(width===390){
        await button('Toggle workspace sidebar').click();
        await page.keyboard.press('Control+k');
        await page.locator('.analysis-composer-input:focus').waitFor();
        await page.locator('aside').waitFor({state:'hidden'});
      }
      await switchView('Prepare & analyze','studio');
      await button('Inspect quality').click();
      await switchView('Explore data','preview');
      const search = page.getByLabel('Search all records');
      await search.fill('no-such-record-98043');
      await page.getByText(/No matching rows/).waitFor();
      await button('Reset view').click();
      await search.fill('North');
      const grid = page.getByRole('region',{name:'Dataset preview'});
      await grid.locator('tbody tr').first().getByText('North',{exact:true}).waitFor();
      await grid.locator('th button').first().click();
      await grid.locator('th[aria-sort="ascending"]').waitFor();
      await button('Reset view').click();
      await button('Next').click();
      assert.equal(await grid.locator('tbody td').first().innerText(),'51');
      await page.keyboard.press('Control+k');
      await page.locator('.analysis-composer-input:focus').waitFor();
      await switchView('Ask','analysis');
      await switchView('Prepare & analyze','studio');
      await page.getByRole('region',{name:'Column quality'}).waitFor();
      console.log('PASS',width);
      if (width === 1440) {
        await page.goto(new URL("/app", page.url()).href);
        let calls = 0;
        await page.route("**/api/**", route => { calls++; return route.abort(); });
        await page.locator(".upload-zone-button").waitFor();
        await page.keyboard.press("Control+k");
        await page.locator(".upload-zone-button:focus").waitFor();
        await page.locator(".upload-welcome input[type=file]").setInputFiles("public/sample-sales-data.csv");
        await page.getByText("Ready",{exact:true}).waitFor();
        await page.getByLabel("Ask a question about your data").fill("What is the total revenue of North?");
        await page.getByLabel("Send question").click();
        await page.locator(".result-metric strong").waitFor();
        assert.equal(Number(await page.locator(".result-metric strong").first().getAttribute("title")).toFixed(2),"361540.22");
        assert.equal(calls, 0);
        console.log("PASS uploaded North revenue offline");
      }
      await page.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
