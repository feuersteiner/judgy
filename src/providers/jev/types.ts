/**
 * How a provider spells the System One question fields that Jev defines and Clef and Gemini reuse.
 * `typesafe` sends bool criteria as `{ true, false }` and a missing option description as `null`.
 * `google` sends `{ true_description, false_description }` and `""`.
 */
export type SystemOneStyle = 'typesafe' | 'google';
