import { afterEach, describe, expect, it, vi } from 'vitest';
import { chatUrl, streamChat } from './streamChat';

afterEach(() => vi.unstubAllGlobals());

function mockFetch(response: Response) {
	const fetchMock = vi.fn().mockResolvedValue(response);
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

describe('chatUrl', () => {
	it('appends /chat to the api url, keeping its path', () => {
		expect(chatUrl('http://localhost:8787').href).toBe('http://localhost:8787/chat');
		expect(chatUrl('https://example.com/widget-api').href).toBe('https://example.com/widget-api/chat');
		expect(chatUrl('https://example.com/widget-api/').href).toBe('https://example.com/widget-api/chat');
	});
});

describe('streamChat', () => {
	it('posts the history and passes each streamed token on', async () => {
		const fetchMock = mockFetch(
			new Response('data: {"response":"Hi"}\n\ndata: {"response":" there"}\n\ndata: [DONE]\n\n', {
				headers: { 'Content-Type': 'text/event-stream' },
			}),
		);
		const tokens: string[] = [];
		const messages = [{ role: 'user' as const, content: 'Hello' }];

		await streamChat('http://localhost:8787', messages, (token) => tokens.push(token));

		expect(tokens).toEqual(['Hi', ' there']);
		const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit];
		expect(url.href).toBe('http://localhost:8787/chat');
		expect(init.method).toBe('POST');
		expect(JSON.parse(init.body as string)).toEqual({ messages });
	});

	it('explains a rate limit response', async () => {
		mockFetch(new Response('{"error":"rate limit exceeded"}', { status: 429 }));
		await expect(streamChat('http://x.test', [], () => {})).rejects.toThrow('Too many messages');
	});

	it('reports other failures with the status code', async () => {
		mockFetch(new Response('{"error":"internal error"}', { status: 500 }));
		await expect(streamChat('http://x.test', [], () => {})).rejects.toThrow('Chat request failed (500)');
	});
});
