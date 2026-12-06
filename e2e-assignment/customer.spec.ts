import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import path from 'node:path';
test.beforeAll(async()=>{
 const req=createRequire(path.resolve('apps/api/package.json')); const {PrismaClient}=req('@prisma/client');const db=new PrismaClient();
 try { const owner=await db.user.create({data:{name:'Browser fixture owner',email:`browser-owner-${Date.now()}@test.invalid`,passwordHash:'fixture'}});
 await db.organization.upsert({where:{slug:'assignment-browser'},update:{},create:{name:'Assignment Help Desk',slug:'assignment-browser',ownerId:owner.id,members:{create:{userId:owner.id,role:'OWNER'}}}});
 } finally {await db.$disconnect();}
});
test('new customer registers, creates, edits and deletes an open ticket on desktop and mobile',async({page})=>{
 await page.goto('/register');await page.getByLabel('Name',{exact:true}).fill('Assignment Customer');await page.getByLabel('Email',{exact:true}).fill(`browser-customer-${Date.now()}@test.invalid`);await page.getByLabel('Password',{exact:true}).fill('password123');await page.getByRole('button',{name:'Create account',exact:true}).click();
 await expect(page).toHaveURL(/\/tickets$/);
 await page.getByRole('link',{name:'Create ticket',exact:true}).click();
 await page.getByLabel('Title',{exact:true}).fill('Account access request');await page.getByLabel('Description',{exact:true}).fill('Please help me recover access to my account.');await page.getByRole('button',{name:'Create ticket',exact:true}).click();
 await expect(page.getByRole('status')).toContainText('Ticket created successfully');
 await page.getByRole('button',{name:'Edit ticket',exact:true}).click();await page.getByLabel('Title',{exact:true}).fill('Corrected account access request');await page.getByRole('button',{name:'Save changes',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Corrected account access request',exact:true})).toBeVisible();
 await page.screenshot({path:'docs/screenshots/assignment-customer-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Edit ticket',exact:true}).click();await expect(page.getByLabel('Description',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
 await page.screenshot({path:'docs/screenshots/assignment-customer-mobile.png',fullPage:true});await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await page.getByRole('button',{name:'Delete ticket',exact:true}).click();await expect(page.getByRole('group',{name:'Confirm ticket deletion'})).toBeVisible();await page.getByRole('button',{name:'Confirm delete',exact:true}).click();
 await expect(page).toHaveURL(/\/tickets$/);await expect(page.getByRole('status')).toContainText('Ticket deleted successfully');await expect(page.getByText('No tickets found for the selected filters.')).toBeVisible();
});
