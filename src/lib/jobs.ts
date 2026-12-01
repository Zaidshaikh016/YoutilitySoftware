import { z } from "zod";
import content from "@/content/jobs.json";
export const jobs = z
  .array(
    z.object({
      id: z.string(),
      title: z.string(),
      department: z.string(),
      location: z.string(),
      employmentType: z.string(),
      description: z.string(),
      active: z.boolean(),
    }),
  )
  .parse(content)
  .filter((job) => job.active);
