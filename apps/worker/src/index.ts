import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { chat } from './chat';
import { rateLimit } from './rate-limit';

const app = new Hono<{ Bindings: Env }>();

app.use('*', (c, next) => {
	const allowedOrigins = c.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim());
	return cors({
		origin: (origin) => (allowedOrigins.includes(origin) ? origin : null),
		allowMethods: ['POST', 'OPTIONS'],
		allowHeaders: ['Content-Type'],
		maxAge: 86400,
	})(c, next);
});

app.get('/health', (c) => c.text('ok'));
app.use('/chat', rateLimit);
app.route('/chat', chat);

app.onError((err, c) => {
	// Hono raises these itself, e.g. 400 for a body that is not valid JSON.
	if (err instanceof HTTPException) return err.getResponse();
	console.error('chat failed', err);
	return c.json({ error: 'internal error' }, 500);
});

export default app;
