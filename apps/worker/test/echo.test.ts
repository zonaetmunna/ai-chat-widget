import { describe, expect, it } from 'vitest';
import { echoReply } from '../src/echo';

describe('echoReply', () => {
	it('echoes the last user message word by word, then [DONE]', async () => {
		const stream = echoReply(
			[
				{ role: 'user', content: 'first' },
				{ role: 'assistant', content: 'Echo: first' },
				{ role: 'user', content: 'second try' },
			],
			0,
		);
		const body = await new Response(stream).text();

		expect(body.split('\n\n').filter(Boolean)).toEqual([
			'data: {"response":"Echo: "}',
			'data: {"response":"second "}',
			'data: {"response":"try"}',
			'data: [DONE]',
		]);
	});
});
