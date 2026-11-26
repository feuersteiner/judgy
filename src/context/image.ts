import { JudgyError } from '../errors.ts';
import type { ImageFormat, ImagePart } from './types.ts';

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
