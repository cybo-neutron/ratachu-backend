import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createUser, getUserByEmail, getUserById } from '@ratachu/database';

const JWT_SECRET = process.env.JWT_SECRET || 'ratachu-jwt-secret-key-change-me-in-production';

export async function handleRegister(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      firstName: z.string().min(1, 'First name is required'),
      lastName: z.string().min(1, 'Last name is required'),
      email: z.email('Invalid email address'),
      password: z.string().min(6, 'Password must be at least 6 characters'),
      avatarUrl: z.url().optional().or(z.literal('')),
    });

    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }

    const { firstName, lastName, email, password, avatarUrl } = parsed.data;

    // Check if user already exists
    const existing = await getUserByEmail({ email });
    if (existing) {
      return reply.status(409).send({ error: 'User already exists with this email' });
    }

    // Hash the password using bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await createUser({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      avatarUrl,
    });

    // Omit password from the response
    const { password: _pw, ...safeUser } = user;
    return reply.status(201).send(safeUser);
  } catch (error: any) {
    return reply.status(400).send({ error: error.message });
  }
}

export async function handleLogin(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const schema = z.object({
      email: z.email('Invalid email address'),
      password: z.string().min(1, 'Password is required'),
    });

    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.format() });
    }

    const { email, password } = parsed.data;

    // Retrieve user by email
    const user = await getUserByEmail({ email });
    if (!user) {
      return reply.status(401).send({ error: 'Invalid email or password' });
    }

    // Compare password with hashed password
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return reply.status(401).send({ error: 'Invalid email or password' });
    }

    // Sign JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set cookie (HttpOnly, SameSite=Lax, Secure dynamically based on NODE_ENV)
    const isProduction = process.env.NODE_ENV === 'production';
    const cookieFlags = `Path=/; HttpOnly; SameSite=Lax; Max-Age=${
      7 * 24 * 60 * 60
    }${isProduction ? '; Secure' : ''}`;
    reply.header('Set-Cookie', `token=${token}; ${cookieFlags}`);

    // Return user information
    const { password: _pw, ...safeUser } = user;
    return reply.send({ user: safeUser });
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleLogout(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    // Clear the token cookie
    reply.header(
      'Set-Cookie',
      `token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
    );
    return reply.send({ message: 'Logged out successfully' });
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}

export async function handleMe(request: FastifyRequest, reply: FastifyReply) {
  try {
    const cookieHeader = request.headers.cookie;
    if (!cookieHeader) {
      return reply.status(401).send({ error: 'Unauthorized: No session cookie' });
    }

    // Parse cookies from request headers
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map((c) => {
        const parts = c.trim().split('=');
        return [parts[0], parts.slice(1).join('=')];
      })
    );
    const token = cookies['token'];

    if (!token) {
      return reply.status(401).send({ error: 'Unauthorized: No token found' });
    }

    // Verify JWT
    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return reply.status(401).send({ error: 'Unauthorized: Invalid token' });
    }

    if (!decoded || !decoded.userId) {
      return reply.status(401).send({ error: 'Unauthorized: Invalid token payload' });
    }

    // Retrieve user by ID
    const user = await getUserById({ id: decoded.userId });
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized: User not found' });
    }

    const { password: _pw, ...safeUser } = user;
    return reply.send({ user: safeUser });
  } catch (error: any) {
    return reply.status(500).send({ error: error.message });
  }
}
