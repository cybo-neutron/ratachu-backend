import { FastifyInstance } from 'fastify';
import { createUser, getUserByEmail } from '@ratachu/database';

export default async function authRoutes(fastify: FastifyInstance) {
  // POST /auth/register - register a new user
  fastify.post<{
    Body: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      avatarUrl?: string;
    };
  }>('/register', async (request, reply) => {
    try {
      const existing = await getUserByEmail({ email: request.body.email });
      if (existing) {
        return reply.status(409).send({ error: 'User already exists with this email' });
      }
      const user = await createUser(request.body);
      // Omit password from the response
      const { password: _pw, ...safeUser } = user;
      return reply.status(201).send(safeUser);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  });

  // POST /auth/login - authenticate a user
  fastify.post<{
    Body: { email: string; password: string };
  }>('/login', async (request, reply) => {
    try {
      const { email, password } = request.body;
      const user = await getUserByEmail({ email });
      if (!user) {
        return reply.status(401).send({ error: 'Invalid email or password' });
      }
      // TODO: Replace with proper password hash comparison (e.g. bcrypt.compare)
      if (user.password !== password) {
        return reply.status(401).send({ error: 'Invalid email or password' });
      }
      const { password: _pw, ...safeUser } = user;
      // TODO: Generate and return a JWT token here
      return reply.send({ user: safeUser, token: null });
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  });
}
