import {test,expect} from '@playwright/test';
test('battle rehearsal starts, skips and restores legal position',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Physical iOS WebGL not covered');
 test.setTimeout(240000);
 await page.goto('/battle.html');
 const host=page.locator('#battleHost');
 await expect(host).toHaveAttribute('data-phase','ready',{timeout:45000});
 await expect.poll(async()=>Number(await host.getAttribute('data-triangles')),{timeout:45000}).toBeGreaterThan(1000);
 // Both controls are exercised within one browser task: slow software WebGL
 // cannot consume the entire short rehearsal before the skip click.
 const observed=await page.evaluate(()=>{
  const host=document.getElementById('battleHost'),play=document.getElementById('playBattle'),skip=document.getElementById('skipBattle');
  if(play.disabled)throw Error('Play disabled');
  play.click();
  const phase=host.dataset.phase,enabled=!skip.disabled;
  if(!enabled)throw Error('Skip disabled during reveal');
  skip.click();
  return {phase,enabled,after:host.dataset.phase};
 });
 expect(observed).toEqual({phase:'reveal',enabled:true,after:'complete'});
 await expect(page.locator('#result')).toContainText('Brancas vencem');
 await page.locator('#resetBattle').click();
 await expect(host).toHaveAttribute('data-phase','ready');
 await expect(page.locator('#result')).toBeEmpty();
 // Also exercise the ordinary timed path, independently of skipping.
 await page.locator('#playBattle').click();
 await expect(host).toHaveAttribute('data-phase','complete',{timeout:60000});
 await expect(page.locator('#result')).toContainText('Brancas vencem');
 await page.locator('#resetBattle').click();
 await expect(host).toHaveAttribute('data-phase','ready');
 await page.screenshot({path:'test-results/battle-rehearsal.png'});
});
