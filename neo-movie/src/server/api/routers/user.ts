import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";

export const userRouter = createTRPCRouter({
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;
    const user = await ctx.db.user.findUnique({ 
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        phone: true,
        location: true,
        bio: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    if (!user) throw new Error("User not found");
    return user;
  }),

  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).optional(),
        email: z.string().optional().refine((email) => {
          if (!email || email === "") return true;
          return z.string().email().safeParse(email).success;
        }, {
          message: "Email invalide"
        }),
        phone: z.string().nullable().optional(),
        location: z.string().nullable().optional(),
        bio: z.string().nullable().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      
      const updated = await ctx.db.user.update({
        where: { id: userId },
        data: {
          ...(input.name !== undefined && { name: input.name }),
          ...(input.email !== undefined && { email: input.email === "" ? null : input.email }),
          ...(input.phone !== undefined && { phone: input.phone }),
          ...(input.location !== undefined && { location: input.location }),
          ...(input.bio !== undefined && { bio: input.bio }),
        },
      });

      return updated;
    }),
});
