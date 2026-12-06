import request from "supertest";
import { app } from "../app.js";
import { prisma } from "../config/prisma.js";
import { signAccessToken } from "../common/utils/jwt.js";
import { env } from "../config/env.js";

describe("Assignment customer workflow with real persistence", () => {
  let org: string, customer: string, other: string, admin: string;
  const slug = `assignment-review-${Date.now()}`;
  const originalRegistrationSlug = env.SUPPORTIQ_REGISTRATION_ORG_SLUG;
  const auth = (id: string) => ({ Authorization: `Bearer ${signAccessToken(id)}` });
  beforeAll(async () => {
    const owner = await prisma.user.create({data:{name:"Reviewer",email:`reviewer-${Date.now()}@test.invalid`,passwordHash:"fixture"}});
    admin = owner.id;
    const organization = await prisma.organization.create({data:{name:"Assignment",slug,ownerId:admin,members:{create:{userId:admin,role:"OWNER"}}}});
    org = organization.id;
    env.SUPPORTIQ_REGISTRATION_ORG_SLUG = slug;
    for (const name of ["customer", "other"]) {
      const response = await request(app).post("/api/v1/auth/register").send({name, email:`${name}-${Date.now()}@test.invalid`,password:"password123",role:"ADMIN"}).expect(201);
      const id = response.body.data.user.id;
      expect(await prisma.organizationMember.findUnique({where:{organizationId_userId:{organizationId:org,userId:id}}})).toMatchObject({role:"CUSTOMER"});
      if (name === "customer") customer=id; else other=id;
    }
  });
  afterAll(async () => { env.SUPPORTIQ_REGISTRATION_ORG_SLUG = originalRegistrationSlug; await prisma.$disconnect(); });
  const create = async () => (await request(app).post(`/api/v1/organizations/${org}/tickets`).set(auth(customer)).send({title:"Help with account",description:"Cannot access my account",priority:"LOW"}).expect(201)).body.data.ticket;
  test("owned open edit persists, rejects stale/invalid/foreign edits, and preserves lifecycle",async()=>{
    const t=await create();
    const body={title:"Corrected title",description:"Corrected account description",priority:"HIGH",updatedAt:t.updatedAt};
    await request(app).patch(`/api/v1/tickets/${t.id}`).set(auth(other)).send(body).expect(403);
    await request(app).patch(`/api/v1/tickets/${t.id}`).send(body).expect(401);
    await request(app).patch(`/api/v1/tickets/${t.id}`).set(auth(customer)).send({...body,status:"RESOLVED"}).expect(400);
    await request(app).patch(`/api/v1/tickets/${t.id}`).set(auth(customer)).send(body).expect(200);
    expect(await prisma.ticket.findUnique({where:{id:t.id}})).toMatchObject({title:body.title,priority:"HIGH",status:"OPEN",customerId:customer});
    await request(app).patch(`/api/v1/tickets/${t.id}`).set(auth(customer)).send(body).expect(409);
    const mine=await request(app).get(`/api/v1/organizations/${org}/tickets`).set(auth(other)).expect(200);
    expect(mine.body.data.tickets.some((row:{id:string})=>row.id===t.id)).toBe(false);
  });
  test("deletion removes active access but retains durable history",async()=>{
    const t=await create();
    await prisma.ticketMessage.create({data:{ticketId:t.id,senderId:customer,body:"Retain historical conversation"}});
    await request(app).delete(`/api/v1/tickets/${t.id}`).set(auth(admin)).send({updatedAt:t.updatedAt}).expect(403);
    await request(app).delete(`/api/v1/tickets/${t.id}`).set(auth(customer)).send({updatedAt:t.updatedAt}).expect(200);
    await request(app).get(`/api/v1/tickets/${t.id}`).set(auth(customer)).expect(404);
    await request(app).post(`/api/v1/tickets/${t.id}/messages`).set(auth(customer)).send({body:"Late message"}).expect(404);
    const list=await request(app).get(`/api/v1/organizations/${org}/tickets`).set(auth(admin)).expect(200);
    expect(list.body.data.tickets.some((row:{id:string})=>row.id===t.id)).toBe(false);
    expect((await prisma.ticket.findUniqueOrThrow({where:{id:t.id}})).deletedAt).not.toBeNull();
    expect(await prisma.ticketMessage.count({where:{ticketId:t.id}})).toBe(1);
    expect(await prisma.activityLog.count({where:{ticketId:t.id,type:"TICKET_DELETED"}})).toBe(1);
  });
  test("public demo identity cannot edit or delete even its own open ticket",async()=>{
    const t=await create();
    const email=(await prisma.user.findUniqueOrThrow({where:{id:customer}})).email;
    const prior=process.env.DEMO_READONLY_EMAILS;
    process.env.DEMO_READONLY_EMAILS=email;
    try {
      await request(app).delete(`/api/v1/tickets/${t.id}`).set(auth(customer)).send({updatedAt:t.updatedAt}).expect(403);
      await request(app).patch(`/api/v1/tickets/${t.id}`).set(auth(customer)).send({title:"Changed title",description:"Changed description",priority:"LOW",updatedAt:t.updatedAt}).expect(403);
      expect((await prisma.ticket.findUniqueOrThrow({where:{id:t.id}})).deletedAt).toBeNull();
    } finally { if(prior===undefined) delete process.env.DEMO_READONLY_EMAILS; else process.env.DEMO_READONLY_EMAILS=prior; }
  });
  test("staff lifecycle change prevents subsequent customer edit/delete",async()=>{
    const t=await create();
    await request(app).patch(`/api/v1/tickets/${t.id}/status`).set(auth(admin)).send({status:"IN_PROGRESS"}).expect(200);
    await request(app).delete(`/api/v1/tickets/${t.id}`).set(auth(customer)).send({updatedAt:t.updatedAt}).expect(409);
    await request(app).patch(`/api/v1/tickets/${t.id}`).set(auth(customer)).send({title:"Changed title",description:"Changed description",priority:"LOW",updatedAt:t.updatedAt}).expect(409);
  });
});
