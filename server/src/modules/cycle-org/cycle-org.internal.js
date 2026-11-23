import { prisma } from "../../common/database/prisma.js";

export const actions = {
  getCycle: async ({ cycleId }) => prisma.cycle.findUnique({ where: { id: cycleId } }),
};
