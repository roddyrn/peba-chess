import {test,expect} from '@playwright/test';
test('character studio renders distinct published models and protects candidates',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Physical iOS WebGL not covered');test.setTimeout(240000);
 await page.goto('/characters.html');const stage=page.locator('#stage');
 await expect(stage).toHaveAttribute('data-state','ready',{timeout:60000});
 await expect(stage).toHaveAttribute('data-model','armored_king.glb');
 await expect.poll(async()=>Number(await stage.getAttribute('data-triangles')),{timeout:30000}).toBeGreaterThan(1000);
 await page.locator('#pause').click();await expect(stage).toHaveAttribute('data-playing','false');
 await page.locator('#play').click();await expect(stage).toHaveAttribute('data-playing','true');
 await page.locator('[data-id=n]').click();await expect(stage).toHaveAttribute('data-model','animatedKnightInPlateArmour.glb',{timeout:60000});
 await expect(page.locator('#clip option')).toHaveCount(9);for(const name of ['Idle','Run','Attack','Hit'])await expect(page.locator('#clip option').filter({hasText:new RegExp('^'+name+' ·')})).toHaveCount(1);
 await page.locator('[data-id=q]').click();await expect(stage).toHaveAttribute('data-state','candidate');
 await expect(page.locator('#localFile')).toBeVisible();await expect(page.locator('#license')).toContainText('Licença a verificar');
});
