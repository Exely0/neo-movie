import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";

export const watchedRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z
        .object({
          take: z.number().min(1).max(200).optional().default(100),
          skip: z.number().min(0).optional().default(0),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.session!.user!.id;
      const take = input?.take ?? 100;
      const skip = input?.skip ?? 0;

      const items = await ctx.db.watched.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take,
        skip,
      });

      return items;
    }),

  isWatched: protectedProcedure
    .input(z.object({ tmdbId: z.number() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.session!.user!.id;
      const row = await ctx.db.watched
        .findUnique({
          where: {
            userId_tmdbId: {
              userId,
              tmdbId: input.tmdbId,
            } as any,
          } as any,
        })
        .catch(() => null);

      return !!row;
    }),

  add: protectedProcedure
    .input(
      z.object({
        tmdbId: z.number(),
        title: z.string().min(1).optional(),
        posterPath: z.string().nullable().optional(),
        type: z.enum(["MOVIE", "TV"]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session!.user!.id;
      const existing = await ctx.db.watched.findFirst({
        where: { userId, tmdbId: input.tmdbId },
      });
      if (existing) return existing;

      const created = await ctx.db.watched.create({
        data: {
          tmdbId: input.tmdbId,
          title: input.title ?? null,
          posterPath: input.posterPath ?? null,
          type: input.type,
          userId: userId!,
        },
      });
      return created;
    }),

  remove: protectedProcedure
    .input(z.object({ tmdbId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session!.user!.id;
      const deleted = await ctx.db.watched.deleteMany({
        where: { userId, tmdbId: input.tmdbId },
      });
      return { count: deleted.count };
    }),
});
