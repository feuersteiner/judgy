export enum InputContextTypeEnum {
	Text = 'text',
	Image = 'image',
	Video = 'video',
	Pdf = 'pdf'
}

export interface InputContext {
	readonly type: InputContextTypeEnum;
	/** The text itself when `type` is `InputContextTypeEnum.Text`, base64 for every other type. */
	readonly value: string;
}
