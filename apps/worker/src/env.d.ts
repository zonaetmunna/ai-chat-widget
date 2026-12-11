// Matches the bindings in wrangler.jsonc. `wrangler types` can regenerate this.
interface Env {
	// Missing in the `echo` environment.
	AI?: Ai;
	RATE_LIMITER: RateLimit;
	ALLOWED_ORIGINS: string;
	SYSTEM_PROMPT: string;
	// "workers-ai" (default) or "echo"
	AI_PROVIDER?: string;
}
