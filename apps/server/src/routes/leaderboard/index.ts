import type { FastifyInstance } from 'fastify';
import { ensureMember, loadLeaderboard } from '../../services/Leagues.js';

const errorResponse = {
  type: 'object',
  properties: { error: { type: 'string' } },
};

// 🔐 The serializer drops anything not listed: a row can never carry a name, an id or an address
const leaderboardResponse = {
  type: 'object',
  required: ['league', 'endsAt', 'visible', 'rows', 'lastWeek'],
  properties: {
    league: { type: 'integer' },
    endsAt: { type: 'string' },
    visible: { type: 'boolean' },
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['rank', 'initials', 'avatarId', 'xp', 'me'],
        properties: {
          rank: { type: 'integer' },
          initials: { type: 'string' },
          avatarId: { type: ['string', 'null'] },
          xp: { type: 'integer' },
          me: { type: 'boolean' },
        },
      },
    },
    lastWeek: {
      type: ['object', 'null'],
      required: ['weekStart', 'rank', 'league', 'outcome'],
      properties: {
        weekStart: { type: 'string' },
        rank: { type: 'integer' },
        league: { type: 'integer' },
        outcome: { type: 'string', enum: ['up', 'stay', 'down'] },
      },
    },
  },
};

/** The weekly ladder. Prefix: /api/leaderboard */
export async function leaderboardRoutes(app: FastifyInstance) {
  app.get(
    '',
    {
      schema: {
        tags: ['Profile'],
        summary: 'This week’s group, and last week’s result',
        security: [{ bearerAuth: [] }],
        response: { 200: leaderboardResponse, 401: errorResponse },
      },
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      onRequest: [app.authenticate],
    },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const now = new Date();
      await ensureMember(app.prisma, userId, now);
      return reply.send(await loadLeaderboard(app.prisma, userId, now));
    }
  );
}
