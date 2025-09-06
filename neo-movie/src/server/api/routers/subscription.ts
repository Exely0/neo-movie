import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "@/server/api/trpc";

export const subscriptionRouter = createTRPCRouter({
  getPlans: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.subscriptionPlan.findMany({
      orderBy: { price: "asc" },
    });
  }),

  getCurrentSubscription: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session!.user!.id!;
    return ctx.db.userSubscription.findUnique({
      where: { userId },
      include: { plan: true },
    });
  }),

  subscribe: protectedProcedure
    .input(z.object({ planId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.session!.user!.id!;

      if (!userId) {
        throw new Error("User ID is undefined");
      }

      const user = await ctx.db.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error("User not found in database");
      }

      const plan = await ctx.db.subscriptionPlan.findUnique({
        where: { id: input.planId },
      });

      if (!plan) {
        throw new Error("Subscription plan not found");
      }

      const existingSubscription = await ctx.db.userSubscription.findUnique({
        where: { userId },
      });

      if (existingSubscription) {
        const updated = await ctx.db.userSubscription.update({
          where: { userId },
          data: {
            planId: input.planId,
            isActive: true,
            startDate: new Date(),
            endDate: null,
          },
          include: { plan: true },
        });

        await ctx.db.subscriptionHistory.create({
          data: {
            userId,
            planId: input.planId,
            action: "RENEWED",
            startDate: new Date(),
          },
        });

        return updated;
      } else {
        const created = await ctx.db.userSubscription.create({
          data: {
            userId,
            planId: input.planId,
            isActive: true,
          },
          include: { plan: true },
        });

        await ctx.db.subscriptionHistory.create({
          data: {
            userId,
            planId: input.planId,
            action: "SUBSCRIBED",
            startDate: new Date(),
          },
        });

        return created;
      }
    }),

  cancel: protectedProcedure.mutation(async ({ ctx }) => {
    const userId = ctx.session!.user!.id!;
    const cancelled = await ctx.db.userSubscription.update({
      where: { userId },
      data: {
        isActive: false,
        endDate: new Date(),
      },
      include: { plan: true },
    });

    await ctx.db.subscriptionHistory.create({
      data: {
        userId,
        planId: cancelled.planId,
        action: "CANCELLED",
        startDate: cancelled.startDate,
        endDate: new Date(),
      },
    });

    return cancelled;
  }),

  getHistory: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session!.user!.id!;
    return ctx.db.subscriptionHistory.findMany({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    });
  }),
});
