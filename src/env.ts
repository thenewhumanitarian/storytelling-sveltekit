import { defineEnvVars } from '@sveltejs/kit/env';

const optional = { schema: (value: string | undefined) => value };

export const variables = defineEnvVars({
	PUBLIC_ACCESS_TOKEN: { public: true, static: true },
	PUBLIC_BASE_URL: { public: true, static: true },
	PUBLIC_CLIMATE_SUPABASE_PUBLISHABLE_KEY: { public: true, ...optional },
	PUBLIC_ENABLE_VISUAL_EDITOR: { public: true, static: true },
	PUBLIC_GA4_ID: { public: true, ...optional },
	PUBLIC_MAPBOX_TOKEN: { public: true, ...optional },
	PUBLIC_REGION: { public: true, static: true },

	AMAZEE_AI_API_KEY: optional,
	AMAZEE_AI_BASE_URL: optional,
	AMAZEE_AI_MODEL: optional,
	CLIMATE_ADMIN_PASS: optional,
	CLIMATE_ADMIN_USER: optional,
	CLIMATE_AI_PROVIDERS: optional,
	CLIMATE_AUTO_PUBLISH: optional,
	CLIMATE_BLOCKED_PHRASES: optional,
	CLIMATE_MINIMAX_MODEL: optional,
	CLIMATE_MODERATION_MODELS: optional,
	CLIMATE_SUPABASE_SECRET_KEY: optional,
	CLIMATE_SUPABASE_URL: optional,
	DEPLOY_SESSION_SECRET: optional,
	EVENTBRITE_API_KEY: optional,
	EVENTBRITE_API_TOKEN: optional,
	GA4_API_SECRET: optional,
	GA4_ENDPOINT: optional,
	GA_ENDPOINT: optional,
	LOGIN_PASSWORD: optional,
	LOGIN_USERNAME: optional,
	MINIMAX_API_KEY: optional,
	MINIMAX_BASE_URL: optional,
	OPENROUTER_API_KEY: optional,
	THAURA_API_KEY: optional,
	TNH_DEPLOYMENT_READ_TOKEN: optional,
	VERCEL_DEPLOY_HOOK: optional,
	VERCEL_PROJECT_ID: optional,
	VERCEL_TEAM_ID: optional,
	VERCEL_TOKEN: optional
});
