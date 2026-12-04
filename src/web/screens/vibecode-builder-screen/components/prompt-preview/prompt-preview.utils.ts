/** A rough token count: about four characters per token for English text and code. */
export const estimateTokens = (text: string): number => Math.ceil(text.length / 4)
