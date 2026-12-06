import type { PrismaClient, Prisma } from "@prisma/client";
import { AppError } from "../../common/errors/AppError.js";
export async function enrollRegisteredCustomer(db: PrismaClient, slug: string | undefined, input: Prisma.UserCreateArgs) {
  if (!slug) return db.user.create(input);
  return db.$transaction(async tx => {
    const organization = await tx.organization.findUnique({ where: { slug } });
    if (!organization) throw new AppError("Registration workspace is unavailable", 503);
    const user = await tx.user.create(input);
    await tx.organizationMember.create({ data: { organizationId: organization.id, userId: user.id, role: "CUSTOMER" } });
    return user;
  });
}
