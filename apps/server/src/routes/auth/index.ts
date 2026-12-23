import { createHash, randomBytes, randomUUID } from 'node:crypto';
import * as argon2 from 'argon2';
import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Prisma } from '../../../generated/prisma/client.js';
import { config } from '../../config.js';
import { EmailService } from '../../services/EmailService.js';
import { REFRESH_REUSE_CAP, REFRESH_REUSE_WINDOW_MS } from '../../services/RefreshTokens.js';
import { trackActivity } from '../../services/UserActivity.js';
import { clientIp } from '../../lib/clientIp.js';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
// 🔐 argon2 is now the gold standard (OWASP recommendation) over bcrypt.
//    It is memory-hard and computationally expensive (resistant to GPU cracking).
const REFRESH_TOKEN_COOKIE = 'refresh_token';
const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

// 🔐 The reuse window (owner 2026-11-13, `services/RefreshTokens.ts`): /refresh no longer deletes
// the token it rotates; it stamps `rotatedAt` and keeps the row this long. The same token coming
// back inside the window is a reply lost in transit (a phone reconnecting) or two tabs refreshing
// at once, so it gets a fresh token too, and the one already issued stays valid (it may be the one
// the browser keeps: replies can land in either order). A replay after the window is treated as
// theft and ends that sign-in's family, so rotated rows are kept until they expire. In the
// database, so every API machine agrees. A logout removes its family, so no token outlives it.

// 🔐 Serializes concurrent /refresh requests for the same token within this
// process. The rotation's updateMany is atomic at the DB layer (only one request can ever
// see count=1), but the two requests' promises resolve independently. Queuing
// same-token requests removes that ordering dependency entirely: the second
// request's body simply doesn't start until the first has fully finished.
const refreshLocks = new Map<string, Promise<void>>();

async function withRefreshLock<T>(tokenHash: string, fn: () => Promise<T>): Promise<T> {
  const previous = refreshLocks.get(tokenHash) ?? Promise.resolve();
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  refreshLocks.set(tokenHash, held);
  await previous;
  try {
    return await fn();
  } finally {
    release();
    if (refreshLocks.get(tokenHash) === held) {
      refreshLocks.delete(tokenHash);
    }
  }
}
const ACCESS_TOKEN_EXPIRY = '15m'; // Short-lived — lives only in Zustand memory

// ─── REFRESH RATE LIMIT ───────────────────────────────────────────────────────
// 🔐 Two buckets per client IP. A request that presents a refresh cookie — the credential this
//    limit protects — keeps the strict 20 per 15 min. A request with no cookie is the app's boot
//    probe for a signed-out visitor: it is answered 204 with no DB work and nothing issued, so it
//    gets its own, looser bucket. Otherwise ~20 signed-out page loads (one person clicking
//    around, or many visitors behind one NAT / CGNAT address) exhaust the budget and the next
//    signed-in page load gets a 429 at boot and looks signed out.
function hasRefreshCookie(request: FastifyRequest): boolean {
  // cookie name is a known constant — safe, controlled access
  // eslint-disable-next-line security/detect-object-injection
  return Boolean(request.cookies?.[REFRESH_TOKEN_COOKIE]);
}

/** 🔐 Login attempts per visitor: brute-force / credential-stuffing cap (exported for its test) */
export const LOGIN_RATE_LIMIT = { max: 10, timeWindow: '15 minutes' };

/** Username changes per visitor: the 409 says whether a name exists, so keep probing slow */
const USERNAME_RATE_LIMIT = { max: 10, timeWindow: '15 minutes' };

export const REFRESH_RATE_LIMIT = {
  timeWindow: '15 minutes',
  max: (request: FastifyRequest) => (hasRefreshCookie(request) ? 20 : 100),
  keyGenerator: (request: FastifyRequest) =>
    `${hasRefreshCookie(request) ? 'token' : 'probe'}:${clientIp(request)}`,
};

// ─── TOKEN HELPERS ────────────────────────────────────────────────────────────
// 🔐 SHA-256 hash stored in DB — if DB is breached, attacker gets hashes,
//    not valid tokens. SHA-256 is irreversible without the original value.
function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

// 🔐 32 random bytes = 256 bits of entropy — cryptographically unguessable
function generateRefreshToken(): string {
  return randomBytes(32).toString('hex');
}

// ─── SHARED RESPONSE SCHEMAS ──────────────────────────────────────────────────
const userResponse = {
  type: 'object',
  required: ['id', 'email', 'username'],
  properties: {
    id: { type: 'string' },
    email: { type: 'string' },
    username: { type: 'string' },
    avatarId: { type: ['string', 'null'] },
    emailVerifiedAt: { type: ['string', 'null'] },
    // A pending deletion: the dashboard's banner (with its Cancel) reads it after sign-in
    deletionRequestedAt: { type: ['string', 'null'] },
    termsAcceptedAt: { type: ['string', 'null'] },
    termsAcceptedIp: { type: ['string', 'null'] },
  },
} as const;

const tokenResponse = {
  type: 'object',
  required: ['accessToken', 'user'],
  properties: {
    accessToken: { type: 'string' },
    user: userResponse,
  },
} as const;

/** The user columns the API shows (userResponse) — 🔐 never the password hash */
type PublicUserRow = Pick<
  Prisma.UserGetPayload<object>,
  | 'id'
  | 'email'
  | 'username'
  | 'avatarId'
  | 'emailVerifiedAt'
  | 'deletionRequestedAt'
  | 'termsAcceptedAt'
  | 'termsAcceptedIp'
>;

/** A user as every auth response sends it (the SDK's `User`): dates as ISO strings. */
function publicUser(user: PublicUserRow) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    avatarId: user.avatarId ?? null,
    emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
    deletionRequestedAt: user.deletionRequestedAt?.toISOString() ?? null,
    termsAcceptedAt: user.termsAcceptedAt?.toISOString() ?? null,
    termsAcceptedIp: user.termsAcceptedIp,
  };
}

const errorResponse = {
  type: 'object',
  required: ['error'],
  properties: {
    error: { type: 'string' },
  },
} as const;

// ─── REQUEST SCHEMAS ──────────────────────────────────────────────────────────
// Fastify validates ALL incoming data against these BEFORE your handler runs.
// Invalid requests → instant 400 rejection. No DB hit, no CPU wasted.

const registerSchema = {
  tags: ['Auth'],
  summary: 'Register a new user',
  description:
    'Creates a user account and a paper trading account. Returns a 15-min access token. A 7-day refresh token is set as an httpOnly cookie (sameSite: none + secure in production, lax in development).',
  body: {
    type: 'object',
    required: ['email', 'username', 'password', 'acceptedTerms'],
    additionalProperties: false, // 🔐 rejects unknown/extra fields
    properties: {
      email: {
        type: 'string',
        format: 'email', // 🔐 AJV-native email validation
        maxLength: 255,
      },
      username: {
        type: 'string',
        minLength: 3,
        maxLength: 20,
        pattern: '^[a-zA-Z0-9_]+$', // 🔐 alphanumeric + underscore only
      },
      password: {
        type: 'string',
        minLength: 8,
        maxLength: 256, // 🔐 argon2 has no effective limit; 256 keeps schema reasonable
        pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).+$',
      },
      acceptedTerms: {
        type: 'boolean',
        const: true, // ⚖️ must be true
      },
    },
  },
  response: {
    201: tokenResponse,
    400: errorResponse,
    409: errorResponse,
    429: errorResponse,
  },
};

const loginSchema = {
  tags: ['Auth'],
  summary: 'Login',
  description:
    'Authenticate with email and password. Returns a 15-min access token. A 7-day refresh token is set as an httpOnly cookie (sameSite: none + secure in production, lax in development).',
  body: {
    type: 'object',
    required: ['email', 'password'],
    additionalProperties: false,
    properties: {
      email: {
        type: 'string',
        format: 'email',
        maxLength: 255,
      },
      password: { type: 'string', minLength: 1, maxLength: 256 },
    },
  },
  response: {
    200: tokenResponse,
    400: errorResponse,
    401: errorResponse,
  },
};

const refreshSchema = {
  tags: ['Auth'],
  summary: 'Refresh access token',
  description:
    'Uses the httpOnly refresh token cookie (sameSite: none + secure in prod) to issue a new 15-min access token. Old refresh token is deleted and a new one is set (rotation). With no refresh cookie at all there is no session to restore: 204, no body, nothing issued. A cookie that is present but invalid, expired or replayed gets 401.',
  response: {
    200: {
      type: 'object',
      required: ['accessToken'],
      properties: { accessToken: { type: 'string' } },
    },
    204: { type: 'null', description: 'No refresh cookie — no session to restore' },
    401: errorResponse,
  },
};

const logoutSchema = {
  tags: ['Auth'],
  summary: 'Logout',
  description:
    'Deletes the refresh token from the database and clears the httpOnly cookie. The client should discard the access token from memory.',
  response: {
    204: { type: 'null' },
  },
};

const meSchema = {
  tags: ['Auth'],
  summary: 'Get current user',
  description: 'Returns the authenticated user profile and their paper trading account.',
  security: [{ bearerAuth: [] }], // 🔐 tells Swagger UI this route needs a JWT
  response: {
    200: {
      type: 'object',
      required: ['user'],
      properties: {
        user: {
          type: 'object',
          required: ['id', 'email', 'username'],
          properties: {
            ...userResponse.properties,
            account: {
              type: ['object', 'null'],
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                totalBalance: { type: 'string' },
                availableBalance: { type: 'string' },
                unrealizedPnl: { type: 'string' },
                realizedPnl: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
      },
    },
    401: errorResponse,
    500: errorResponse,
  },
} as const;

const forgotPasswordSchema = {
  tags: ['Auth'],
  summary: 'Request password reset',
  description:
    '🔐 Always returns 200 regardless of whether the email exists — prevents email enumeration attacks.',
  body: {
    type: 'object',
    required: ['email'],
    additionalProperties: false,
    properties: {
      email: {
        type: 'string',
        format: 'email',
        maxLength: 255,
      },
    },
  },
  response: {
    200: {
      type: 'object',
      required: ['message'],
      properties: { message: { type: 'string' } },
    },
  },
};

const resetPasswordSchema = {
  tags: ['Auth'],
  summary: 'Reset password using token',
  description:
    'Validates the one-time token and updates the user password. Token expires in 1 hour.',
  body: {
    type: 'object',
    required: ['token', 'password'],
    additionalProperties: false,
    properties: {
      token: { type: 'string', minLength: 64, maxLength: 64 }, // 32 bytes = 64 hex chars
      password: {
        type: 'string',
        minLength: 8,
        maxLength: 256,
        pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).+$',
      },
    },
  },
  response: {
    200: {
      type: 'object',
      required: ['message'],
      properties: { message: { type: 'string' } },
    },
    400: errorResponse,
  },
};

const verifyEmailSchema = {
  tags: ['Auth'],
  summary: 'Verify email address',
  body: {
    type: 'object',
    required: ['token'],
    additionalProperties: false,
    properties: {
      token: { type: 'string', minLength: 64, maxLength: 64 },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: { message: { type: 'string' } },
    },
    400: errorResponse,
  },
};

const resendVerificationSchema = {
  tags: ['Auth'],
  summary: 'Resend verification email',
  body: {
    type: 'object',
    required: ['email'],
    additionalProperties: false,
    properties: {
      email: { type: 'string', format: 'email' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: { message: { type: 'string' } },
    },
    400: errorResponse,
  },
};

const verifyEmailChangeSchema = {
  tags: ['Auth'],
  summary: 'Verify email change',
  body: {
    type: 'object',
    required: ['token'],
    additionalProperties: false,
    properties: {
      token: { type: 'string', minLength: 64, maxLength: 64 },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: { message: { type: 'string' } },
    },
    400: errorResponse,
  },
};

const updatePasswordSchema = {
  tags: ['Auth'],
  summary: 'Update password',
  security: [{ bearerAuth: [] }],
  body: {
    type: 'object',
    required: ['currentPassword', 'newPassword'],
    additionalProperties: false,
    properties: {
      currentPassword: { type: 'string' },
      newPassword: {
        type: 'string',
        minLength: 8,
        maxLength: 256,
        pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).+$',
      },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: { message: { type: 'string' } },
    },
    400: errorResponse,
    401: errorResponse,
  },
};

const updateUsernameSchema = {
  tags: ['Auth'],
  summary: 'Update username',
  security: [{ bearerAuth: [] }],
  body: {
    type: 'object',
    required: ['username'],
    additionalProperties: false,
    properties: {
      username: {
        type: 'string',
        minLength: 3,
        maxLength: 20,
        pattern: '^[a-zA-Z0-9_]+$',
      },
    },
  },
  response: {
    // The handler answers with the updated user (the Settings modal shows the new name)
    200: {
      type: 'object',
      required: ['user'],
      properties: { user: userResponse },
    },
    400: errorResponse,
    401: errorResponse,
    409: errorResponse,
  },
};

const updateEmailSchema = {
  tags: ['Auth'],
  summary: 'Update email',
  security: [{ bearerAuth: [] }],
  body: {
    type: 'object',
    required: ['email', 'currentPassword'],
    additionalProperties: false,
    properties: {
      email: { type: 'string', format: 'email', maxLength: 255 },
      currentPassword: { type: 'string' },
    },
  },
  response: {
    // Nothing changes until the link in the new inbox is used: the handler answers with a message
    200: {
      type: 'object',
      required: ['message'],
      properties: { message: { type: 'string' } },
    },
    400: errorResponse,
    401: errorResponse,
    409: errorResponse,
  },
};

const requestDeletionSchema = {
  tags: ['Auth'],
  summary: 'Request account deletion',
  security: [{ bearerAuth: [] }],
  body: {
    type: 'object',
    required: ['password'],
    additionalProperties: false,
    properties: {
      password: { type: 'string' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: { message: { type: 'string' } },
    },
    400: errorResponse,
    401: errorResponse,
  },
};

const cancelDeletionSchema = {
  tags: ['Auth'],
  summary: 'Cancel account deletion',
  security: [{ bearerAuth: [] }],
  response: {
    200: {
      type: 'object',
      properties: { message: { type: 'string' } },
    },
    401: errorResponse,
  },
};

// ─── COOKIE OPTIONS ───────────────────────────────────────────────────────────
// Shared across setCookie and every clearCookie call — must be identical so browsers
// can match and delete the cookie (mismatched options prevent deletion).
//
// 🔐 sameSite strategy:
//   'none' + secure:true in production → required for cross-domain deployments
//   (client on app.example.com, API on api.example.com) so the browser includes
//   the cookie in cross-site fetch requests with credentials:'include'.
//   'lax' in development → client and API share localhost, no HTTPS needed.
const COOKIE_BASE_OPTIONS = {
  path: '/',
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
  secure: process.env.NODE_ENV === 'production',
} as const;

// Sentinel used to abort the reset-password transaction without leaking stack traces
class TokenConsumedError extends Error {
  constructor() {
    super('Token already consumed by a concurrent request');
  }
}

// ─── ROUTES ───────────────────────────────────────────────────────────────────

export async function authRoutes(app: FastifyInstance) {
  // ─── HELPER: issue tokens ────────────────────────────────────────────────────
  // Issues a short-lived access token and sets a rotating httpOnly refresh cookie.
  // Called from /register, /login, and /refresh — single source of truth.
  /**
   * A new access token and refresh token (cookie). `familyId` ties the refresh token to its
   * sign-in: a login starts a family, a rotation keeps it, a logout deletes it. Returns the access
   * token and the new refresh token's hash
   */
  async function issueTokens(
    reply: FastifyReply,
    userId: string,
    email: string,
    familyId: string = randomUUID()
  ): Promise<{ accessToken: string; tokenHash: string }> {
    // 🔐 Access token: 15 min, stored only in Zustand memory — never touches disk
    const accessToken = app.jwt.sign({ userId, email }, { expiresIn: ACCESS_TOKEN_EXPIRY });

    // 🔐 Refresh token: raw value → httpOnly cookie, SHA-256 hash → DB
    const rawRefresh = generateRefreshToken();
    const tokenHash = hashToken(rawRefresh);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);

    await app.prisma.refreshToken.create({ data: { tokenHash, userId, expiresAt, familyId } });

    void reply.setCookie(REFRESH_TOKEN_COOKIE, rawRefresh, {
      ...COOKIE_BASE_OPTIONS,
      httpOnly: true, // 🔐 JS cannot read this cookie — XSS-safe
      maxAge: REFRESH_TOKEN_TTL_SECONDS,
    });

    return { accessToken, tokenHash };
  }

  // ─── REGISTER ───────────────────────────────────────────────────────────────
  // In-memory lock: prevents a second concurrent request for the same email from
  // proceeding past the duplicate check. The lock is released when the first
  // request completes (success or failure).
  const registrationLocks = new Set<string>();
  // In-memory email-sent guard: prevents sending the verification email twice
  // for the same email within a 5-minute window. Cleaned up by TTL timeout.
  const emailSentGuard = new Set<string>();
  const EMAIL_SENT_TTL_MS = 5 * 60 * 1000;
  // 🔐 Per-email cooldown for forgot-password — separate from the IP rate limit
  //    so a rotating-IP attacker cannot spam one victim's inbox or kill their
  //    reset link by re-issuing tokens. Also equalizes response timing.
  const resetEmailGuard = new Set<string>();
  const RESET_EMAIL_GUARD_TTL_MS = 60 * 1000;
  const RESET_TIMING_EQUALIZE_MS = 250;

  app.post(
    '/register',
    {
      schema: registerSchema,
      config: {
        rateLimit: {
          max: 5,
          timeWindow: '1 hour',
        },
      },
    },
    async (request, reply) => {
      const correlationId = randomUUID();
      const { email, username, password, acceptedTerms } = request.body as {
        email: string;
        username: string;
        password: string;
        acceptedTerms: boolean;
      };

      app.log.info({ correlationId }, '📝 Registration attempt');

      // 🔐 Normalize inputs before processing
      const normalizedEmail = email.toLowerCase().trim();
      const normalizedUsername = username.toLowerCase().trim();

      if (!acceptedTerms) {
        return reply.status(400).send({ error: 'Terms and conditions must be accepted' });
      }

      // 🔐 In-memory dedup lock — if a request for this email is already in flight, reject
      if (registrationLocks.has(normalizedEmail)) {
        app.log.warn(
          { correlationId, email: normalizedEmail },
          'Registration dedup lock hit — concurrent request'
        );
        return reply.status(429).send({ error: 'Registration already in progress' });
      }
      registrationLocks.add(normalizedEmail);

      try {
        // 🔐 Check normalized fields to prevent "j.doe@gm.com" vs "J.Doe@gm.com" bypasses
        app.log.info({ correlationId }, '🔍 Checking for existing user');
        const existing = await app.prisma.user.findFirst({
          where: { OR: [{ email: normalizedEmail }, { username: normalizedUsername }] },
        });
        if (existing) {
          app.log.warn(
            { correlationId, email: normalizedEmail, username: normalizedUsername },
            'Registration failed: email or username already taken'
          );
          return reply.status(409).send({ error: 'Email or username already taken' });
        }

        const hashedPassword = await argon2.hash(password);

        // 🔐 Atomic transaction: user + verification token created together.
        // Also deletes any stale tokens first (idempotency guard).
        app.log.info({ correlationId }, '🔄 Starting DB transaction');
        const { user, rawToken } = await app.prisma.$transaction(async (tx) => {
          const user = await tx.user.create({
            data: {
              email: normalizedEmail,
              username: normalizedUsername,
              password: hashedPassword,
              termsAcceptedAt: new Date(),
              termsAcceptedIp: clientIp(request),
              account: { create: {} },
            },
          });

          // Remove stale tokens so every registration yields exactly one valid token
          await tx.verificationToken.deleteMany({ where: { userId: user.id } });

          const rawToken = generateRefreshToken();
          const tokenHash = hashToken(rawToken);
          const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

          await tx.verificationToken.create({
            data: { tokenHash, userId: user.id, expiresAt },
          });

          return { user, rawToken };
        });
        app.log.info(
          { correlationId, userId: user.id },
          '✅ Transaction committed — user + token created'
        );

        // 🔐 Email-sent guard: if this email already had a verification email within
        // the TTL window, skip sending. This catches edge cases where the handler
        // executes twice (e.g. platform retry, multi-process timing).
        if (emailSentGuard.has(normalizedEmail)) {
          app.log.warn(
            { correlationId, email: normalizedEmail },
            'Email already sent within TTL — skipping duplicate'
          );
        } else {
          emailSentGuard.add(normalizedEmail);
          const timeoutId = setTimeout(
            () => emailSentGuard.delete(normalizedEmail),
            EMAIL_SENT_TTL_MS
          );

          try {
            const verificationUrl = `${config.clientUrl}/verify-email?token=${rawToken}`;
            app.log.info({ correlationId, to: user.email }, '📧 Sending verification email');
            await EmailService.sendVerificationEmail(user.email, verificationUrl);
            app.log.info({ correlationId }, '✅ Verification email sent');
          } catch (err) {
            emailSentGuard.delete(normalizedEmail);
            clearTimeout(timeoutId);
            throw err;
          }
        }

        const { accessToken } = await issueTokens(reply, user.id, user.email);

        return reply.status(201).send({
          accessToken,
          user: publicUser(user),
        });
      } catch (err) {
        // Handle race conditions where two requests for the same user pass the findFirst check
        // but the second one fails at the DB unique constraint level.
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          app.log.warn(
            { correlationId, email: normalizedEmail, username: normalizedUsername },
            'Registration failed: Race condition unique constraint'
          );
          return reply.status(409).send({ error: 'Email or username already taken' });
        }
        app.log.error({ correlationId, err }, '❌ Registration error');
        throw err;
      } finally {
        registrationLocks.delete(normalizedEmail);
      }
    }
  );

  // ─── VERIFY EMAIL ───────────────────────────────────────────────────────────
  app.post('/verify-email', { schema: verifyEmailSchema }, async (request, reply) => {
    const { token } = request.body as { token: string };
    const tokenHash = hashToken(token);

    app.log.info('Verifying email with token hash');

    const stored = await app.prisma.verificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored) {
      app.log.warn('Verification failed: token not found in database');
      return reply.status(400).send({ error: 'Invalid or expired verification token' });
    }

    if (stored.expiresAt < new Date()) {
      app.log.warn({ expiresAt: stored.expiresAt }, 'Verification failed: token expired');
      return reply.status(400).send({ error: 'Invalid or expired verification token' });
    }

    app.log.info({ userId: stored.userId }, 'Token valid, updating user');

    // 🔐 Consume the token FIRST with deleteMany: a concurrent duplicate request (double click,
    //    two tabs, a StrictMode double effect) gets count=0 and a 400, not a P2025 500.
    try {
      await app.prisma.$transaction(async (tx) => {
        const { count } = await tx.verificationToken.deleteMany({ where: { id: stored.id } });
        if (count === 0) throw new TokenConsumedError();
        await tx.user.update({
          where: { id: stored.userId },
          data: { emailVerifiedAt: new Date() },
        });
      });
    } catch (err) {
      if (err instanceof TokenConsumedError) {
        return reply.status(400).send({ error: 'Invalid or expired verification token' });
      }
      throw err;
    }

    return reply.send({ message: 'Email verified successfully. You can now use all features.' });
  });

  // ─── RESEND VERIFICATION ────────────────────────────────────────────────────
  app.post(
    '/resend-verification',
    {
      schema: resendVerificationSchema,
    },
    async (request, reply) => {
      const { email } = request.body as { email: string };
      const normalizedEmail = email.toLowerCase().trim();

      const user = await app.prisma.user.findUnique({ where: { email: normalizedEmail } });

      // 🔐 Standard response even if email not found/already verified (anti-enumeration)
      const SUCCESS_MSG = { message: 'If unverified, a new link has been sent.' };

      if (!user || user.emailVerifiedAt) {
        return reply.send(SUCCESS_MSG);
      }

      // 🔐 Email-sent guard: skip resend if an email was already sent within the TTL
      if (emailSentGuard.has(normalizedEmail)) {
        app.log.warn({ email: normalizedEmail }, 'Resend skipped — email already sent within TTL');
        return reply.send(SUCCESS_MSG);
      }
      emailSentGuard.add(normalizedEmail);
      const timeoutId = setTimeout(() => emailSentGuard.delete(normalizedEmail), EMAIL_SENT_TTL_MS);

      try {
        // Cleanup old tokens
        await app.prisma.verificationToken.deleteMany({ where: { userId: user.id } });

        const rawToken = generateRefreshToken();
        const tokenHash = hashToken(rawToken);
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await app.prisma.verificationToken.create({
          data: { tokenHash, userId: user.id, expiresAt },
        });

        const verificationUrl = `${config.clientUrl}/verify-email?token=${rawToken}`;
        await EmailService.sendVerificationEmail(user.email, verificationUrl);

        return reply.send(SUCCESS_MSG);
      } catch (err) {
        emailSentGuard.delete(normalizedEmail);
        clearTimeout(timeoutId);
        throw err;
      }
    }
  );

  // ─── LOGIN ───────────────────────────────────────────────────────────────────
  app.post(
    '/login',
    { schema: loginSchema, config: { rateLimit: LOGIN_RATE_LIMIT } },
    async (request, reply) => {
      const { email, password } = request.body as {
        email: string;
        password: string;
      };

      const normalizedEmail = email.toLowerCase().trim();
      const user = await app.prisma.user.findUnique({ where: { email: normalizedEmail } });

      // 🔐 Always run a verify-like check even if user not found — prevents timing attacks.
      //    Argon2 verification against a dummy hash ensures CPU time is consistent.
      const DUMMY_HASH =
        '$argon2id$v=19$m=65536,t=3,p=4$vO91vGis5E7A0wB8V9bsww$8C8LCHn7X3O5z/j2tU6F+g';
      const passwordMatch = user
        ? await argon2.verify(user.password, password)
        : await argon2.verify(DUMMY_HASH, password).then(() => false);

      if (!user || !passwordMatch) {
        return reply.status(401).send({ error: 'Invalid email or password' });
      }

      const { accessToken } = await issueTokens(reply, user.id, user.email);
      trackActivity(app, user.id);

      return reply.send({
        accessToken,
        user: publicUser(user),
      });
    }
  );

  // ─── REFRESH ─────────────────────────────────────────────────────────────────
  app.post(
    '/refresh',
    { schema: refreshSchema, config: { rateLimit: REFRESH_RATE_LIMIT } },
    async (request, reply) => {
      // cookie name is a known constant — safe, controlled access
      // eslint-disable-next-line security/detect-object-injection
      const rawToken = request.cookies[REFRESH_TOKEN_COOKIE];

      // The client probes this on every app boot. No cookie means a signed-out visitor, which
      // is a normal answer, not a failed authentication: 204 and nothing issued. 🔐 A cookie
      // that is present but rejected below still gets 401.
      if (!rawToken) {
        return reply.status(204).send();
      }

      const tokenHash = hashToken(rawToken);

      return withRefreshLock(tokenHash, async () => {
        const stored = await app.prisma.refreshToken.findUnique({ where: { tokenHash } });

        // 🔐 Token not found or expired — clear cookie to avoid stale state
        if (!stored || stored.expiresAt < new Date()) {
          void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);
          return reply.status(401).send({ error: 'Invalid or expired refresh token' });
        }

        // 🔐 Token rotation: an atomic stamp, so of two concurrent requests only one rotates
        //    (count 1); `updateMany` with a unique `where` never throws P2025
        const now = new Date();
        const { count: rotated } = await app.prisma.refreshToken.updateMany({
          where: { tokenHash, rotatedAt: null },
          data: { rotatedAt: now },
        });
        if (rotated === 0) {
          // Already rotated, or gone. 🔐 Fail closed: `stored` was read before the stamp, and a
          //    logout, password change or deletion may have removed the row since (they don't
          //    take the refresh lock), so read it again (review on #288). Missing, or not
          //    rotated after all: refused. Rotated inside the reuse window: a lost reply or a
          //    second tab, served a fresh token. Past the window: refused
          const fresh = await app.prisma.refreshToken.findUnique({
            where: { tokenHash },
            select: { rotatedAt: true },
          });
          const rotatedAt = fresh?.rotatedAt;
          // Gone (a logout landed): this browser's session is over, so its cookie goes too
          if (!rotatedAt) {
            void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);
            return reply.status(401).send({ error: 'Invalid or expired refresh token' });
          }
          // 🔐 Rotated past the window: the theft signal. A lost reply or a second tab comes back
          //    within seconds; a token replayed later is treated as stolen. Its sign-in's whole
          //    family is ended, the thief's chain included, while the user's other devices stay
          //    signed in (reviews on #288). The cookie isn't cleared here: the request carried a
          //    stale token, and only the family's own browsers lose their session
          if (now.getTime() - rotatedAt.getTime() > REFRESH_REUSE_WINDOW_MS) {
            const { count: ended } = await app.prisma.refreshToken.deleteMany({
              where: { familyId: stored.familyId },
            });
            app.log.warn(
              { userId: stored.userId, ended },
              'Refresh token reused after the reuse window — treated as stolen, its sign-in ended'
            );
            return reply.status(401).send({ error: 'Invalid or expired refresh token' });
          }
          // 🔐 Capped, atomically across API machines: at most REFRESH_REUSE_CAP re-issues per
          //    rotated token (a lost reply, a second tab), never an unbounded stream of sessions
          const { count: allowed } = await app.prisma.refreshToken.updateMany({
            where: { tokenHash, reuseCount: { lt: REFRESH_REUSE_CAP } },
            data: { reuseCount: { increment: 1 } },
          });
          if (allowed === 0) {
            app.log.warn({ userId: stored.userId }, 'Refresh token reuse cap reached — refused');
            // The cookie stays: the browser may hold a valid token another reply just set
            return reply.status(401).send({ error: 'Invalid or expired refresh token' });
          }
          app.log.warn(
            { userId: stored.userId },
            'Refresh token reused inside the reuse window — issuing a fresh token (lost reply or second tab)'
          );
        }

        // Rotated rows stay until they expire: the 30 s window only decides whether a token is
        // served again, and a replay found later is the theft signal above (review on #288). The
        // daily job removes expired rows; a logout removes its family at once

        // A reuse whose user lookup fails (a transient DB error, a 500) gives its cap slot back, so
        // the client's retry of that 500 is still served (review on #289).
        // 🔐 Only the lookup: it is the one step known to come before any token exists. From the
        //    insert on, a failure may still have left a live token (a connection reset after the
        //    commit), so the slot stays spent and a run of failures can never mint more than
        //    REFRESH_REUSE_CAP sessions (reviews on #293). Best effort: if the refund fails too, the
        //    cap only errs on the strict side
        let user: { id: string; email: string } | null;
        try {
          // Fetch the user to include email in the new access token payload
          user = await app.prisma.user.findUnique({
            where: { id: stored.userId },
            select: { id: true, email: true },
          });
        } catch (err) {
          if (rotated === 0) {
            await app.prisma.refreshToken
              .updateMany({
                where: { tokenHash, reuseCount: { gt: 0 } },
                data: { reuseCount: { decrement: 1 } },
              })
              .catch((refundErr: unknown) => {
                app.log.error({ err: refundErr }, 'Refresh token reuse refund failed');
              });
          }
          throw err;
        }

        if (!user) {
          void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);
          return reply.status(401).send({ error: 'User no longer exists' });
        }

        // The same sign-in's family
        const issued = await issueTokens(reply, user.id, user.email, stored.familyId);

        // 🔐 A logout, password change or deletion may have landed while this request was
        //    rotating (they don't take the refresh lock): if the token we rotated is gone, so is
        //    the session, and the token just issued goes too (review on #288)
        const stillThere = await app.prisma.refreshToken.findUnique({
          where: { tokenHash },
          select: { id: true },
        });
        if (!stillThere) {
          await app.prisma.refreshToken.deleteMany({ where: { tokenHash: issued.tokenHash } });
          void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);
          return reply.status(401).send({ error: 'Invalid or expired refresh token' });
        }

        trackActivity(app, user.id);
        return reply.send({ accessToken: issued.accessToken });
      });
    }
  );

  // ─── LOGOUT ──────────────────────────────────────────────────────────────────
  app.post('/logout', { schema: logoutSchema }, async (request, reply) => {
    // cookie name is a known constant — safe, controlled access
    // eslint-disable-next-line security/detect-object-injection
    const rawToken = request.cookies[REFRESH_TOKEN_COOKIE];

    if (rawToken) {
      const tokenHash = hashToken(rawToken);
      const stored = await app.prisma.refreshToken.findUnique({
        where: { tokenHash },
        select: { familyId: true },
      });
      // 🔐 deleteMany is idempotent — no P2025 if already expired/deleted
      await app.prisma.refreshToken.deleteMany({ where: { tokenHash } });
      // 🔐 And the rest of this sign-in's family: a token rotated just before this logout can't
      //    be served a fresh session. Only this session's: other devices stay signed in (reviews
      //    on #288)
      if (stored) {
        await app.prisma.refreshToken.deleteMany({ where: { familyId: stored.familyId } });
      }
    }

    void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);
    return reply.status(204).send();
  });

  // ─── FORGOT PASSWORD ────────────────────────────────────────────���────────────
  app.post(
    '/forgot-password',
    {
      schema: forgotPasswordSchema,
      config: {
        rateLimit: {
          max: config.nodeEnv === 'development' ? 20 : 3,
          timeWindow: config.nodeEnv === 'development' ? '1 minute' : '15 minutes',
        },
      }, // 🔐 strict rate limit in prod — prevents email enumeration via timing
    },
    async (request, reply) => {
      const { email } = request.body as { email: string };

      // 🔐 Always return 200 — never reveal whether the email exists
      const SAFE_RESPONSE = { message: 'If that email exists, a reset link has been sent.' };

      const normalizedEmail = email.toLowerCase().trim();
      app.log.info({ normalizedEmail }, 'Forgot password requested');

      // 🔐 Per-email cooldown — stops an attacker rotating IPs from flooding a
      //    victim's inbox and continuously invalidating their reset link.
      if (resetEmailGuard.has(normalizedEmail)) {
        return reply.send(SAFE_RESPONSE);
      }
      resetEmailGuard.add(normalizedEmail);
      setTimeout(() => {
        resetEmailGuard.delete(normalizedEmail);
      }, RESET_EMAIL_GUARD_TTL_MS);

      const user = await app.prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (!user) {
        // 🔐 Equalize response time with the existing-user path so the endpoint
        //    cannot enumerate registered emails via timing. Perform the same
        //    token-hash cost plus a bounded delay in place of the email send.
        const throwaway = generateRefreshToken();
        hashToken(throwaway);
        await new Promise((r) => setTimeout(r, RESET_TIMING_EQUALIZE_MS));
        app.log.info({ normalizedEmail }, 'Forgot password: user not found (uniform response)');
        return reply.send(SAFE_RESPONSE);
      }

      // Invalidate any existing unused tokens for this user before issuing a new one
      await app.prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, usedAt: null },
      });

      const rawToken = generateRefreshToken(); // reuse same 256-bit generator
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await app.prisma.passwordResetToken.create({
        data: { tokenHash, userId: user.id, expiresAt },
      });

      const resetUrl = `${config.clientUrl}/reset-password?token=${rawToken}`;

      try {
        await EmailService.sendPasswordResetEmail(email, resetUrl);
      } catch (err) {
        // 🔐 Log but never propagate — a delivery failure must not reveal whether
        //    the email exists (a 500 only for existing users breaks anti-enumeration)
        app.log.error({ err }, 'Failed to queue password reset email');
      }

      return reply.send(SAFE_RESPONSE);
    }
  );

  // ─── RESET PASSWORD ───────────────────────────────────────────────────────────
  app.post('/reset-password', { schema: resetPasswordSchema }, async (request, reply) => {
    const { token, password } = request.body as { token: string; password: string };

    const tokenHash = hashToken(token);

    const resetToken = await app.prisma.passwordResetToken.findUnique({ where: { tokenHash } });

    // 🔐 Unified error message — don't reveal whether token was invalid vs expired
    if (!resetToken || resetToken.expiresAt < new Date() || resetToken.usedAt !== null) {
      return reply.status(400).send({ error: 'Invalid or expired reset token' });
    }

    // Is this browser signed in to the account being reset? (Looked up before the sessions are
    // revoked below, so the cookie can be cleared afterwards.)
    // cookie name is a known constant — safe, controlled access
    // eslint-disable-next-line security/detect-object-injection
    const rawRefresh = request.cookies[REFRESH_TOKEN_COOKIE];
    const browserSession = rawRefresh
      ? await app.prisma.refreshToken.findUnique({
          where: { tokenHash: hashToken(rawRefresh) },
          select: { userId: true },
        })
      : null;

    const hashedPassword = await argon2.hash(password);

    // 🔐 Interactive transaction: consume the token FIRST so that if a concurrent
    //    request races through the findUnique check, its updateMany returns count=0
    //    and the entire transaction is aborted before the password is updated.
    //    Doing it in the opposite order would let both requests update the password
    //    even when one should have been rejected.
    try {
      await app.prisma.$transaction(async (tx) => {
        const { count } = await tx.passwordResetToken.updateMany({
          where: { tokenHash, usedAt: null },
          data: { usedAt: new Date() },
        });
        if (count === 0) throw new TokenConsumedError();

        await tx.user.update({
          where: { id: resetToken.userId },
          data: {
            password: hashedPassword,
            emailVerifiedAt: new Date(),
          },
        });
      });
    } catch (err) {
      if (err instanceof TokenConsumedError) {
        return reply.status(400).send({ error: 'Invalid or expired reset token' });
      }
      throw err;
    }

    // 🔐 Invalidate all active sessions — force re-login after password change
    await app.prisma.refreshToken.deleteMany({ where: { userId: resetToken.userId } });
    // …including this browser's, if it was one of them: clear its now-dead refresh cookie so the
    // next page load doesn't present a revoked token and get a 401.
    if (browserSession?.userId === resetToken.userId) {
      void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);
    }

    return reply.send({ message: 'Password updated successfully. Please log in again.' });
  });

  // ─── ME (protected) ────────────────────────────────────────────────────────
  app.get('/me', { schema: meSchema, onRequest: [app.authenticate] }, async (request, reply) => {
    try {
      const userId = (request.user as { userId: string }).userId;

      const user = await app.prisma.user.findUnique({
        where: { id: userId },
        // 🔐 Never load the password hash into memory — omit it from the query
        omit: { password: true },
        include: {
          account: true,
        },
      });

      if (!user) {
        return reply.status(401).send({ error: 'User not found' });
      }

      return reply.send({
        user: {
          ...publicUser(user),
          account: user.account
            ? {
                ...user.account,
                totalBalance: user.account.totalBalance.toString(),
                availableBalance: user.account.availableBalance.toString(),
                unrealizedPnl: user.account.unrealizedPnl.toString(),
                realizedPnl: user.account.realizedPnl.toString(),
                createdAt: user.account.createdAt.toISOString(),
                updatedAt: user.account.updatedAt.toISOString(),
              }
            : null,
        },
      });
    } catch (err) {
      app.log.error({ err }, 'Failed to fetch me');
      return reply.status(500).send({ error: 'Internal Server Error' });
    }
  });

  // ─── UPDATE PASSWORD (protected) ─────────────────────────────────────────────
  app.patch(
    '/password',
    { schema: updatePasswordSchema, onRequest: [app.authenticate] },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { currentPassword, newPassword } = request.body as {
        currentPassword?: string;
        newPassword?: string;
      };

      if (!currentPassword || !newPassword) {
        return reply.status(400).send({ error: 'Missing current or new password' });
      }

      const user = await app.prisma.user.findUnique({ where: { id: userId } });
      if (!user) return reply.status(401).send({ error: 'User no longer exists' });

      const match = await argon2.verify(user.password, currentPassword);
      if (!match) return reply.status(401).send({ error: 'Invalid current password' });

      const hashed = await argon2.hash(newPassword);
      await app.prisma.user.update({
        where: { id: userId },
        data: { password: hashed },
      });

      // 🔐 Standards: Invalidate all other sessions (including the current one if not careful)
      // Here we logout after password change for maximum security.
      await app.prisma.refreshToken.deleteMany({ where: { userId } });
      void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);

      return reply.send({ message: 'Password updated. Please log in again.' });
    }
  );

  // ─── UPDATE USERNAME (protected) ─────────────────────────────────────────────
  app.patch(
    '/username',
    {
      schema: updateUsernameSchema,
      onRequest: [app.authenticate],
      config: { rateLimit: USERNAME_RATE_LIMIT },
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { username } = request.body as { username?: string };

      if (!username) {
        return reply.status(400).send({ error: 'Username is required' });
      }

      const normalizedUsername = username.toLowerCase().trim();

      const existing = await app.prisma.user.findFirst({
        where: { username: normalizedUsername, NOT: { id: userId } },
      });

      if (existing) {
        return reply.status(409).send({ error: 'Username already taken' });
      }

      try {
        const user = await app.prisma.user.update({
          where: { id: userId },
          data: { username: normalizedUsername },
          omit: { password: true },
        });
        return reply.send({ user: publicUser(user) });
      } catch (err) {
        // Someone took the name between the check and the write: the unique index says so
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          return reply.status(409).send({ error: 'Username already taken' });
        }
        throw err;
      }
    }
  );

  // ─── UPDATE EMAIL (protected) ───────────────────────────────────────────────
  app.patch(
    '/email',
    { schema: updateEmailSchema, onRequest: [app.authenticate] },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { email, currentPassword } = request.body as {
        email?: string;
        currentPassword?: string;
      };

      if (!email || !currentPassword) {
        return reply.status(400).send({ error: 'Email and current password are required' });
      }

      const normalizedEmail = email.toLowerCase().trim();

      const user = await app.prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return reply.status(401).send({ error: 'User no longer exists' });
      }

      const passwordMatch = await argon2.verify(user.password, currentPassword);
      if (!passwordMatch) {
        return reply.status(401).send({ error: 'Invalid current password' });
      }

      const existing = await app.prisma.user.findFirst({
        where: { email: normalizedEmail, NOT: { id: userId } },
      });

      if (existing) {
        return reply.status(409).send({ error: 'Email already taken' });
      }

      // 🔐 Don't update immediately. Issue verification token for the NEW email.
      const rawToken = generateRefreshToken();
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await app.prisma.emailChangeToken.create({
        data: { tokenHash, userId, newEmail: normalizedEmail, expiresAt },
      });

      const verificationUrl = `${config.clientUrl}/verify-email-change?token=${rawToken}`;
      await EmailService.sendEmailChangeVerification(normalizedEmail, verificationUrl);

      return reply.send({ message: 'Verification link sent to your new email address.' });
    }
  );

  // ─── VERIFY EMAIL CHANGE ─────────────────────────────────────────────────────
  app.post('/verify-email-change', { schema: verifyEmailChangeSchema }, async (request, reply) => {
    const { token } = request.body as { token: string };
    const tokenHash = hashToken(token);

    const stored = await app.prisma.emailChangeToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.expiresAt < new Date()) {
      return reply.status(400).send({ error: 'Invalid or expired token' });
    }

    const oldEmail = stored.user.email;
    const newEmail = stored.newEmail;

    // 🔐 Consume the token FIRST with deleteMany: a concurrent duplicate request gets count=0
    //    and a 400 (and no second security-alert email), not a P2025 500.
    try {
      await app.prisma.$transaction(async (tx) => {
        const { count } = await tx.emailChangeToken.deleteMany({ where: { id: stored.id } });
        if (count === 0) throw new TokenConsumedError();
        await tx.user.update({
          where: { id: stored.userId },
          data: {
            email: newEmail,
            emailVerifiedAt: new Date(),
            // 🔐 Consent to be mailed is consent for one address: it does not follow the change
            fillEmailOptIn: false,
            fillEmailOptInAt: null,
          },
        });
        // 🔐 Standards: Security logout after email change
        await tx.refreshToken.deleteMany({ where: { userId: stored.userId } });
      });
    } catch (err) {
      if (err instanceof TokenConsumedError) {
        return reply.status(400).send({ error: 'Invalid or expired token' });
      }
      throw err;
    }

    await EmailService.sendEmailChangedSecurityAlert(oldEmail, oldEmail, newEmail);
    void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);

    return reply.send({ message: 'Email updated successfully. Please log in again.' });
  });

  // ─── DELETE ACCOUNT (protected) ──────────────────────────────────────────────
  app.delete(
    '/account',
    {
      schema: requestDeletionSchema,
      onRequest: [app.authenticate],
      config: {
        rateLimit: {
          max: 3,
          timeWindow: '15 minutes',
        },
      },
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { password } = request.body as { password?: string };

      if (!password) {
        return reply.status(400).send({ error: 'Password is required' });
      }

      const user = await app.prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return reply.status(401).send({ error: 'User no longer exists' });
      }

      const passwordMatch = await argon2.verify(user.password, password);
      if (!passwordMatch) {
        return reply.status(401).send({ error: 'Invalid password' });
      }

      const deletionRequestedAt = new Date();
      const deletionDate = new Date(deletionRequestedAt.getTime() + 30 * 24 * 60 * 60 * 1000);

      // 🧪 TEST MODE: Immediate deletion in development + Test Policy Email
      if (process.env.NODE_ENV === 'development') {
        // Send the scheduled deletion email first so the user can test/verify it
        await EmailService.sendDeletionRequestedEmail(user.email, user.username, deletionDate);

        await app.prisma.user.delete({ where: { id: userId } });
        await app.prisma.refreshToken.deleteMany({ where: { userId } });
        void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);
        return reply.send({ message: 'Account deleted immediately & test email sent (dev mode).' });
      }

      await app.prisma.user.update({
        where: { id: userId },
        data: { deletionRequestedAt },
      });

      await EmailService.sendDeletionRequestedEmail(user.email, user.username, deletionDate);

      // 🔐 Force logout after deletion request
      await app.prisma.refreshToken.deleteMany({ where: { userId } });
      void reply.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_BASE_OPTIONS);

      return reply.send({ message: 'Account scheduled for deletion in 30 days.' });
    }
  );

  // ─── CANCEL DELETION (protected) ─────────────────────────────────────────────
  app.post(
    '/cancel-deletion',
    { schema: cancelDeletionSchema, onRequest: [app.authenticate] },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };

      const user = await app.prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return reply.status(401).send({ error: 'User no longer exists' });
      }

      await app.prisma.user.update({
        where: { id: userId },
        data: { deletionRequestedAt: null, deletionWarningSentAt: null },
      });

      await EmailService.sendDeletionCancelledEmail(user.email, user.username);

      return reply.send({ message: 'Account deletion request cancelled successfully.' });
    }
  );
}
