import {test,expect} from '@playwright/test';

test('account settings shows one actionable sync error',async({page})=>{
 await page.route('**/api/cloud/session',route=>route.fulfill({json:{configured:true,user:{id:'11111111-1111-4111-8111-111111111111',name:'Synthetic'}}}));
 await page.route('**/api/cloud/sync*',route=>route.fulfill({status:400,json:{error:'invalid_sync_request',details:'origin_mismatch'}}));
 await page.goto('/settings');
 await expect(page.getByRole('alert').filter({hasText:'origin_mismatch'})).toHaveCount(1);
 await expect(page.getByRole('button',{name:/Đồng bộ ngay/}).first()).toBeEnabled();
});
