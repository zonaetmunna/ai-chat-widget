// The worker sends server-sent events: `data: {"response":"..."}` lines, then `data: [DONE]`.
export function parseEventLine(line: string): string | null {
	if (!line.startsWith('data:')) return null;
	const data = line.slice(5).trim();
	if (!data || data === '[DONE]') return null;

	try {
		const event = JSON.parse(data) as { response?: unknown };
		return typeof event.response === 'string' && event.response ? event.response : null;
	} catch {
		return null;
	}
}

// Yields reply tokens from an SSE body. Chunks can split lines anywhere, so partial lines are buffered.
export async function* readTokens(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
	const reader = body.pipeThrough(new TextDecoderStream()).getReader();
	let buffer = '';

	while (true) {
		const { value, done } = await reader.read();
		if (done) break;

		buffer += value;
		const lines = buffer.split(/\r?\n/);
		buffer = lines.pop() ?? '';

		for (const line of lines) {
			const token = parseEventLine(line);
			if (token) yield token;
		}
	}

	const last = parseEventLine(buffer);
	if (last) yield last;
}
