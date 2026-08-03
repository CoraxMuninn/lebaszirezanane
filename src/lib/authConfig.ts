/**
 * Authentication settings shared by Auth.js and the route proxy.
 * Production fails closed without a stable signing secret.
 */
const configuredSecret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

if (process.env.NODE_ENV === "production" && !configuredSecret) {
  throw new Error("Missing AUTH_SECRET (or legacy NEXTAUTH_SECRET) in production.");
}

export const authSecret = configuredSecret;
