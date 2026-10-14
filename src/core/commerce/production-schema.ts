import { z } from "zod";
export const productionSchema = z.object({ operator: z.string().trim().max(100), printer: z.string().trim().max(100), note: z.string().trim().max(2000), paymentReference: z.string().trim().max(200), readyDate: z.iso.date().or(z.literal("")) });
