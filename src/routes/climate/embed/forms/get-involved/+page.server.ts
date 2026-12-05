import { formStamp } from '#lib/server/climate-guard.ts';
import { tipAction } from '#lib/server/climate-tips.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ formStamp: formStamp() });

export const actions = { tip: tipAction } satisfies Actions;
