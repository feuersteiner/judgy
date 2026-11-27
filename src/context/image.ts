import { JudgyError } from '../errors.ts';
import type { Context, ImageFormat, ImageLimits, ImagePart } from './types.ts';

const signatures: Readonly<Record<ImageFormat, string>> = { png: 'iVBORw0KGgo', jpeg: '/9j/' };
const mimeTypes: Readonly<Record<ImageFormat, string>> = { png: 'image/png', jpeg: 'image/jpeg' };
const formats: readonly ImageFormat[] = ['png', 'jpeg'];

/** Standard base64 with padding and no whitespace, which every provider accepts. */
const isBase64 = (value: string): boolean =>
	value.length % 4 === 0 && /^[A-Za-z0-9+/]*={0,2}$/.test(value);

/** Reads the image format from the first bytes of a base64 string. `undefined` when it is neither PNG nor JPEG. */
export const detectImageFormat = (base64: string): ImageFormat | undefined =>
	formats.find((format) => base64.startsWith(signatures[format]));

export const imagePart = (base64: string): ImagePart => {
	const format =
		typeof base64 === 'string' && isBase64(base64) ? detectImageFormat(base64) : undefined;
	if (!format)
		throw new JudgyError('context().image() needs a base64 string holding a PNG or JPEG.');
	return Object.freeze({ type: 'image', base64, format });
};

export const mimeType = (part: ImagePart): string => mimeTypes[part.format];

export const dataUrl = (part: ImagePart): string => `data:${mimeType(part)};base64,${part.base64}`;

const decodedBytes = ({ base64 }: ImagePart): number =>
	(base64.length / 4) * 3 - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);

/** Leaves out, in order, the images past a provider's documented count and size limits, and says so. */
export const fitImages = (context: Context, limits: ImageLimits, provider: string): Context => {
	const { count = Infinity, bytes = Infinity, totalBytes = Infinity } = limits;
	let kept = 0;
	let total = 0;
	const parts = context.parts.filter((part) => {
		if (part.type === 'text') return true;
		const size = decodedBytes(part);
		if (kept >= count || size > bytes || total + size > totalBytes) {
			console.error(`judgy: an image goes past ${provider}'s image limits, so it was left out.`);
			return false;
		}
		kept += 1;
		total += size;
		return true;
	});
	return { parts };
};
