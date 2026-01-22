import type { ParamMatcher } from '@sveltejs/kit';

export const match = ((param: string): param is ('production' | 'quality') => {
	return param === 'production' || param === 'quality';
}) satisfies ParamMatcher;