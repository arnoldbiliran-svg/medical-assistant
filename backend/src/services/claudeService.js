const Anthropic = require('@anthropic-ai/sdk');
const { SYSTEM_PROMPT } = require('../prompts/systemPrompt');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5';
const MAX_TOKENS = Number(process.env.CLAUDE_MAX_TOKENS || 4096);

/**
 * Sends one or more document images to Claude and returns the parsed
 * structured report (see systemPrompt.js for the JSON shape).
 *
 * @param {Array<{ base64: string, mediaType: string }>} images
 * @param {string} [userNote] optional free-text context from the patient
 */
async function analyzeDocument(images, userNote) {
  if (!images || images.length === 0) {
    throw new Error('At least one image is required.');
  }

  const imageBlocks = images.map((img) => ({
    type: 'image',
    source: {
      type: 'base64',
      media_type: img.mediaType,
      data: img.base64,
    },
  }));

  const textInstruction = userNote
    ? `Please analyze the attached document(s). Patient-provided context: "${userNote}"`
    : 'Please analyze the attached document(s).';

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: [...imageBlocks, { type: 'text', text: textInstruction }],
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock) {
    throw new Error('No text response from Claude.');
  }

  const cleaned = textBlock.text.replace(/```json|```/g, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    throw new Error(
      `Claude response was not valid JSON. Raw response: ${cleaned.slice(0, 500)}`
    );
  }

  return parsed;
}

module.exports = { analyzeDocument, MODEL };
