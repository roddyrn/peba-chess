import {test,expect} from '@playwright/test';
test('3D: imported models, actual rendered triangles, capture and camera',async({page,browserName})=>{
 test.skip(browserName!=='chromium','WebKit software WebGL availability varies in CI');
 test.setTimeout(240000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('#local').click();await page.locator('#start').click();
 const host=page.locator('#sceneHost');await expect(host.locator('canvas')).toBeVisible({timeout:30000});await expect(host).toHaveAttribute('data-models','12');await expect(host).toHaveAttribute('data-pieces','32');
 await expect.poll(async()=>Number(await host.getAttribute('data-triangles')),{timeout:45000}).toBeGreaterThan(1000);
 await expect(host).toHaveAttribute('data-camera-ready','true',{timeout:45000});const assertFit=async()=>{const points=JSON.parse(await host.getAttribute('data-board-bounds'));for(const p of points)for(const v of p)expect(v).toBeGreaterThanOrEqual(0);for(const p of points)for(const v of p)expect(v).toBeLessThanOrEqual(1);const xs=points.map(p=>p[0]);expect(Math.max(...xs)-Math.min(...xs)).toBeGreaterThan(.83)};await assertFit();await page.screenshot({path:'test-results/royal-3d-perspective.png'});
 await page.locator('#menu').click();await page.locator('#cameraMode').selectOption('top');await page.locator('#closeMenu').click();
 await expect(host).toHaveAttribute('data-camera','top');await expect(host).toHaveAttribute('data-camera-ready','true',{timeout:45000});await assertFit();
 await expect(host).toHaveAttribute('data-artwork','royal-01.2');const tap=async(f,r)=>{const box=await host.boundingBox();const points=JSON.parse(await host.getAttribute('data-square-points'));const [x,y]=points['abcdefgh'[f]+r];await page.mouse.click(box.x+x,box.y+y);};
 const move=async(a,b,n)=>{await expect(host).toHaveAttribute('data-animating','false',{timeout:45000});await tap(...a);await tap(...b);await expect(page.locator('#history li')).toHaveCount(n,{timeout:30000});await expect(host).toHaveAttribute('data-animating','false',{timeout:45000})};
 await move([4,2],[4,4],1);await move([3,7],[3,5],2);await move([4,4],[3,5],3);await expect(host).toHaveAttribute('data-captures','1');await expect(host).toHaveAttribute('data-pieces','31');await page.screenshot({path:'test-results/royal-3d-capture.png'});await page.locator('#restoreView').click();await expect(host).toHaveAttribute('data-camera-ready','true',{timeout:45000});expect(errors).toEqual([]);
});
