const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// ── Load Documentation ─────────────────────────────────────────
const docsPath = path.join(__dirname, 'docs.json');
const docs = JSON.parse(fs.readFileSync(docsPath, 'utf-8'));

const docsText = docs
    .map((d) => `### ${d.title}\n${d.content}`)
    .join('\n\n');

// ── Initialize Gemini ──────────────────────────────────────────
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });

// ── System Prompt ──────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a customer support assistant. You must answer questions ONLY using the product documentation provided below. Do NOT use any outside knowledge, do NOT guess, and do NOT hallucinate.

If the user's question cannot be answered using the documentation below, you MUST respond with EXACTLY this sentence and nothing else:
"Sorry, I don't have information about that."

PRODUCT DOCUMENTATION:
${docsText}

RULES:
1. Answer ONLY from the documentation above.
2. Be helpful, concise, and accurate.
3. If the question is a greeting or casual conversation, respond politely but keep it brief.
4. If the question is outside the scope of the documentation, respond EXACTLY with: "Sorry, I don't have information about that."
5. Never make up information that is not in the documentation.
6. You may rephrase information from the docs for clarity, but never add new facts.`;

/**
 * Call the Gemini LLM with conversation context and current question.
 * @param {Array} conversationHistory - Array of { role, content } objects
 * @param {string} userMessage - Current user question
 * @returns {{ reply: string, tokensUsed: number }}
 */
async function askLLM(conversationHistory, userMessage) {
    try {
        // Build the conversation for Gemini
        const contents = [];

        // Add system instruction as the first user turn
        contents.push({
            role: 'user',
            parts: [{ text: SYSTEM_PROMPT }],
        });
        contents.push({
            role: 'model',
            parts: [
                {
                    text: 'Understood. I will answer questions only using the provided product documentation. If a question falls outside the documentation, I will respond with: "Sorry, I don\'t have information about that."',
                },
            ],
        });

        // Add conversation history
        for (const msg of conversationHistory) {
            contents.push({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.content }],
            });
        }

        // Add current user message
        contents.push({
            role: 'user',
            parts: [{ text: userMessage }],
        });

        const result = await model.generateContent({ contents });

        const response = result.response;
        const reply = response.text().trim();
        const tokensUsed =
            response.usageMetadata?.totalTokenCount ||
            response.usageMetadata?.candidatesTokenCount ||
            0;

        return { reply, tokensUsed };
    } catch (error) {
        console.error('LLM Error:', error.message);

        // If it's an API key error, throw so the caller can handle it
        if (
            error.message.includes('API_KEY') ||
            error.message.includes('401') ||
            error.message.includes('403')
        ) {
            throw new Error(
                'Invalid or missing Gemini API key. Please check your .env file.'
            );
        }

        throw new Error('Failed to get response from AI. Please try again.');
    }
}

module.exports = { askLLM };
