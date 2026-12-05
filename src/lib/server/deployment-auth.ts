import {
	DEPLOY_SESSION_SECRET,
	LOGIN_PASSWORD,
	LOGIN_USERNAME,
	VERCEL_TOKEN
} from '$app/env/private';
import { DeploymentSession } from './deployment-session';

export const deploymentSession = new DeploymentSession(
	LOGIN_USERNAME,
	LOGIN_PASSWORD,
	DEPLOY_SESSION_SECRET ?? VERCEL_TOKEN
);
