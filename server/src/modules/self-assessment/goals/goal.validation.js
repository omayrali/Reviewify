import { z } from "zod";

import { paginationQuerySchema } from "../../../common/utils/pagination.util.js";

export const goalIdParamsSchema = z.object({
  goalId: z.uuid(),
});

export const listGoalsQuerySchema = paginationQuerySchema.extend({
  reviewId: z.uuid(),
});
