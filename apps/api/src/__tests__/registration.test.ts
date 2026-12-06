import { enrollRegisteredCustomer } from "../modules/auth/registration.js";
const tx = { organization: { findUnique: jest.fn() }, user: { create: jest.fn() }, organizationMember: { create: jest.fn() } };
const db = { ...tx, $transaction: jest.fn() };
const input = { data: { name: "Customer", email: "customer@example.test", passwordHash: "hashed" } };
beforeEach(() => { jest.resetAllMocks(); db.$transaction.mockImplementation(fn=>fn(tx)); tx.organization.findUnique.mockResolvedValue({id:"support"}); tx.user.create.mockResolvedValue({id:"new-user"}); });
test("configured registration grants CUSTOMER only in the configured workspace", async () => {
  await enrollRegisteredCustomer(db as never, "support", input);
  expect(tx.organization.findUnique).toHaveBeenCalledWith({where:{slug:"support"}});
  expect(tx.organizationMember.create).toHaveBeenCalledWith({data:{organizationId:"support",userId:"new-user",role:"CUSTOMER"}});
  expect(db.$transaction).toHaveBeenCalledTimes(1);
});
test("missing configured workspace refuses registration before creating the user", async () => {
  tx.organization.findUnique.mockResolvedValue(null);
  await expect(enrollRegisteredCustomer(db as never,"missing",input)).rejects.toMatchObject({statusCode:503});
  expect(tx.user.create).not.toHaveBeenCalled();
});
test("unconfigured SaaS signup preserves its existing behavior", async () => {
  await enrollRegisteredCustomer(db as never,undefined,input);
  expect(tx.user.create).toHaveBeenCalledWith(input);
  expect(tx.organizationMember.create).not.toHaveBeenCalled();
});
