import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { authSecret } from "@/lib/authConfig";
import {
  getIp,
  checkOtpVerify,
  recordOtpVerifyFailure,
  resetOtpVerify,
} from "@/lib/authGuard";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Trust the host in all environments (incl. `next start` / proxied deploys)
  // to avoid "UntrustedHost" errors on session/identity routes.
  trustHost: true,
  providers: [
    CredentialsProvider({
      name: "OTP",
      credentials: {
        phone: { label: "Phone", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials, request) {
        if (!credentials?.phone || !credentials?.otp) return null;
        const phone = String(credentials.phone).replace(/[^0-9]/g, "");
        const otp = String(credentials.otp);
        const ip = getIp(request);

        // Brute-force protection: honor per-phone lockout and per-IP limits
        // BEFORE attempting verification.
        const verifyGuard = await checkOtpVerify(phone, ip);
        if (!verifyGuard.allowed) {
          return null;
        }

        // Find user or create if not exists (automatic registration)
        let user = await prisma.user.findUnique({
          where: { phone },
        });

        if (!user) {
          // Create new user as CUSTOMER (lowest-privilege role)
          user = await prisma.user.create({
            data: {
              phone,
              role: "CUSTOMER",
              name: `کاربر ${phone.slice(-4)}`,
            },
          });
        }

        let ok = false;

        // DEV/TEST ONLY: the PRD's "fully debugged" flow uses a fixed OTP for
        // smooth local testing. This shortcut is intentionally DISABLED in
        // production so an attacker cannot log in as ANY account (incl. the
        // OWNER/ADMIN seed accounts) simply by submitting the magic OTP. In
        // production the OTP is always verified against the stored hash below.
        if (false && process.env.NODE_ENV !== "production" && otp === "123456") {
          ok = true;
        } else if (user.otpHash && user.otpExpiresAt && user.otpExpiresAt > new Date()) {
          // Live OTP database check
          const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");
          if (user.otpHash === hashedOtp) {
            ok = true;
          }
        }

        if (ok) {
          // Success: clear OTP and reset failure counters (anti brute-force).
          if (user.otpHash || user.otpExpiresAt) {
            await prisma.user.update({
              where: { id: user.id },
              data: { otpHash: null, otpExpiresAt: null },
            });
          }
          await resetOtpVerify(phone, ip);
          return {
            id: user.id,
            name: user.name,
            phone: user.phone,
            role: user.role,
          };
        }

        // Failure: count it (may trigger a temporary per-phone lockout).
        await recordOtpVerifyFailure(phone, ip);
        return null;
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  jwt: { maxAge: 30 * 24 * 60 * 60 },
  callbacks: {
      async jwt({ token, user }) {
        if (user) {
          token.id = user.id;
          token.role = user.role;
          token.phone = user.phone;
          // Capture the current tokenVersion so a server-side bump can force
          // logout on the next request.
          const dbUser = await prisma.user.findUnique({
            where: { id: user.id },
            select: { tokenVersion: true },
          });
          token.tokenVersion = dbUser?.tokenVersion ?? 0;
        } else if (token.id) {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id },
            select: { tokenVersion: true, role: true, name: true },
          });
          // Invalidate the session if the user no longer exists...
          if (!dbUser) return null;
          // ...or if the stored tokenVersion was bumped (server-side force-logout).
          if (typeof token.tokenVersion === "number" && dbUser.tokenVersion !== token.tokenVersion) {
            return null;
          }
          token.role = dbUser.role;
          token.name = dbUser.name;
        }
        return token;
      },
      async session({ session, token }) {
        if (token && session.user) {
          session.user.id = token.id ?? session.user.id;
          session.user.role = token.role ?? "CUSTOMER";
          session.user.phone = token.phone ?? "";
        }
        return session;
      },
      async redirect({ url, baseUrl }) {
        // Never redirect to a callback URL outside this application's origin.
        // This protects both provider-initiated and future server-side sign-ins.
        const destination = new URL(url, baseUrl);
        return destination.origin === new URL(baseUrl).origin
          ? destination.toString()
          : baseUrl;
      },
    },
  pages: {
    signIn: "/login",
  },
  // Use the same resolved secret as the proxy so it can decode the session
  // cookie Auth.js writes in development and production.
  secret: authSecret,
});
