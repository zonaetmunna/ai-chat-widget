import { describe, expect, it } from 'vitest';
import { parseEventLine, readTokens } from './sse';

function streamOf(chunks: string[]): ReadableStream<Uint8Array> {
	const encoder = new TextEncoder();
	return new ReadableStream({
		start(controller) {
			for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
			controller.close();
		},
	});
}

async function collect(chunks: string[]): Promise<string[]> {
	const tokens: string[] = [];
	for await (const token of readTokens(streamOf(chunks))) tokens.push(token);
	return tokens;
}

describe('parseEventLine', () => {
	it('returns the response token of a data line', () => {
		expect(parseEventLine('data: {"response":"Hi"}')).toBe('Hi');
		expect(parseEventLine('data:{"response":" there"}')).toBe(' there');
	});

	it('ignores the done marker, comments, other fields and empty tokens', () => {
		expect(parseEventLine('data: [DONE]')).toBeNull();
		expect(parseEventLine(': keep-alive')).toBeNull();
		expect(parseEventLine('event: message')).toBeNull();
		expect(parseEventLine('data: {"response":"","usage":{"total_tokens":12}}')).toBeNull();
		expect(parseEventLine('')).toBeNull();
	});

	it('skips malformed JSON instead of throwing', () => {
		expect(parseEventLine('data: {"response":')).toBeNull();
		expect(parseEventLine('data: {"response":42}')).toBeNull();
	});
});

describe('readTokens', () => {
	it('yields tokens in order from a well formed stream', async () => {
		const body = 'data: {"response":"Hello"}\n\ndata: {"response":", world"}\n\ndata: [DONE]\n\n';
		expect(await collect([body])).toEqual(['Hello', ', world']);
	});

	it('joins lines split across chunks', async () => {
		const chunks = ['data: {"resp', 'onse":"Hel', 'lo"}\n\ndata: {"response":"!"', '}\n\n'];
		expect(await collect(chunks)).toEqual(['Hello', '!']);
	});

	it('handles CRLF line endings', async () => {
		expect(await collect(['data: {"response":"a"}\r\n\r\ndata: {"response":"b"}\r\n\r\n'])).toEqual(['a', 'b']);
	});

	it('keeps a final event that has no trailing newline', async () => {
		expect(await collect(['data: {"response":"a"}\n\ndata: {"response":"b"}'])).toEqual(['a', 'b']);
	});

	it('decodes multi-byte characters split between chunks', async () => {
		const bytes = new TextEncoder().encode('data: {"response":"héllo 👋"}\n\n');
		const body = new ReadableStream<Uint8Array>({
			start(controller) {
				controller.enqueue(bytes.slice(0, 21));
				controller.enqueue(bytes.slice(21));
				controller.close();
			},
		});
		const tokens: string[] = [];
		for await (const token of readTokens(body)) tokens.push(token);
		expect(tokens).toEqual(['héllo 👋']);
	});
});
