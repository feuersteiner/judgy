/** The most tasks `all` runs at once. */
const limit = 16;

/**
 * Runs tasks in parallel, at most 16 at a time, and resolves to their results in task order.
 * Rejects with the first error, and starts no new task once one has failed.
 */
export const all = async <T>(tasks: readonly (() => Promise<T>)[]): Promise<T[]> => {
	const results = new Array<T>(tasks.length);
	let next = 0;
	let failed = false;
	const work = async () => {
		while (!failed && next < tasks.length) {
			const index = next++;
			try {
				results[index] = await tasks[index]!();
			} catch (error) {
				failed = true;
				throw error;
			}
		}
	};
	await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, work));
	return results;
};
