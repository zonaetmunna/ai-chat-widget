import { vi } from 'vitest';

export const ORIGIN = 'http://localhost:5173';

export function makeEnv(overrides: Partial<Env> = {}): Env {
	return {
		AI_PROVIDER: 'echo',
		ALLOWED_ORIGINS: `${ORIGIN}, https://example.com`,
		SYSTEM_PROMPT: 'Be brief.',
		RATE_LIMITER: { limit: vi.fn().mockResolvedValue({ success: true }) },
		...overrides,
	};
}

export function postChat(body: unknown, headers: Record<string, string> = {}): RequestInit {
	return {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Origin: ORIGIN, ...headers },
		body: JSON.stringify(body),
	};
}

export function sseStream(events: string[]): ReadableStream<Uint8Array> {
	const encoder = new TextEncoder();
	return new ReadableStream({
		start(controller) {
			for (const event of events) controller.enqueue(encoder.encode(`data: ${event}\n\n`));
			controller.close();
		},
	});
}
