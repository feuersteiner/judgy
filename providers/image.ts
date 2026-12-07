export const imageFormat = (base64: string) => (base64.startsWith('iVBOR') ? 'png' : 'jpeg');
