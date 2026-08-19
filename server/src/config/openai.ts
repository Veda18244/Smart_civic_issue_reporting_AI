import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;
const isMockAI = !apiKey || apiKey === 'your-openai-api-key';

let openai: OpenAI | null = null;

if (!isMockAI) {
  openai = new OpenAI({
    apiKey: apiKey,
  });
  console.log('OpenAI client initialized successfully.');
} else {
  console.warn('OpenAI API key is missing or set to placeholder. Running in Mock AI Mode.');
}

export { openai, isMockAI };
