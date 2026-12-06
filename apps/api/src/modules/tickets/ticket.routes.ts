import { Router } from "express";
import { authenticate } from "../../common/middleware/auth.middleware.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { asyncHandler } from "../../common/utils/asyncHandler.js";
import { requireOrgMember } from "../organizations/org.rbac.js";
import { blockDemoWrites } from "../../common/middleware/demoReadOnly.middleware.js";
import {
  editOwnTicketHandler, deleteOwnTicketHandler,
  assignTicketHandler,
  createTicketHandler,
  getTicketDetailsHandler,
  listTicketsHandler,
  updateTicketStatusHandler
} from "./ticket.controller.js";
import {
  editTicketSchema, deleteTicketSchema,
  assignTicketSchema,
  createTicketSchema,
  listTicketsSchema,
  ticketIdParamSchema,
  updateTicketStatusSchema
} from "./ticket.schema.js";

export const orgTicketRoutes = Router({
  mergeParams: true
});

orgTicketRoutes.use(authenticate);
orgTicketRoutes.use(requireOrgMember());

orgTicketRoutes.post(
  "/",
  blockDemoWrites(),
  validate(createTicketSchema),
  asyncHandler(createTicketHandler)
);
orgTicketRoutes.get("/", validate(listTicketsSchema), asyncHandler(listTicketsHandler));

export const ticketRoutes = Router();

ticketRoutes.use(authenticate);

ticketRoutes.get(
  "/:ticketId",
  validate(ticketIdParamSchema),
  asyncHandler(getTicketDetailsHandler)
);

ticketRoutes.patch(
  "/:ticketId/status",
  blockDemoWrites(),
  validate(updateTicketStatusSchema),
  asyncHandler(updateTicketStatusHandler)
);

ticketRoutes.patch(
  "/:ticketId/assign",
  blockDemoWrites(),
  validate(assignTicketSchema),
  asyncHandler(assignTicketHandler)
);
ticketRoutes.patch("/:ticketId", blockDemoWrites(), validate(editTicketSchema), asyncHandler(editOwnTicketHandler));
ticketRoutes.delete("/:ticketId", blockDemoWrites(), validate(deleteTicketSchema), asyncHandler(deleteOwnTicketHandler));
