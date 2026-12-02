import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createOrder, orderInputSchema } from "./orders";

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

  /** Заявки з сайту: замовлення з кошика і «передзвоніть мені» */
  orders: router({
    create: publicProcedure.input(orderInputSchema).mutation(({ input, ctx }) => {
      const forwarded = ctx.req.headers["x-forwarded-for"];
      const clientKey =
        (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim() ||
        ctx.req.socket?.remoteAddress ||
        "unknown";
      return createOrder(input, clientKey);
    }),
  }),
});

export type AppRouter = typeof appRouter;
