// Matches the bindings in wrangler.jsonc. `wrangler types` can regenerate this.
interface Env {
	AI: Ai;
	RATE_LIMITER: RateLimit;
	ALLOWED_ORIGINS: string;
	SYSTEM_PROMPT: string;
}
