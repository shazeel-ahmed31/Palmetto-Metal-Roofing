import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createBooking, listBookings } from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
  bookings: router({
    create: publicProcedure
      .input(
        z.object({
          name: z.string().min(2).max(160),
          phone: z.string().min(7).max(40),
          email: z.string().email().max(320).optional().or(z.literal("")),
          city: z.string().max(120).optional(),
          propertyType: z.string().max(80).optional(),
          service: z.string().min(2).max(120),
          schedule: z.string().max(80).optional(),
          preferredDate: z.string().max(40).optional(),
          details: z.string().max(2000).optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const id = await createBooking({
          name: input.name,
          phone: input.phone,
          email: input.email ? input.email : null,
          city: input.city ?? null,
          propertyType: input.propertyType ?? null,
          service: input.service,
          schedule: input.schedule ?? null,
          preferredDate: input.preferredDate ?? null,
          details: input.details ?? null,
        });
        return { success: true, id };
      }),
    list: adminProcedure.query(async () => {
      return listBookings(200);
    }),
  }),
});

export type AppRouter = typeof appRouter;
