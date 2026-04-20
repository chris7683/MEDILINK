import { Message } from '@/src/types';

// Replace with your Anthropic API key
const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? '';
const API_URL = 'https://api.anthropic.com/v1/messages';

async function callClaude(systemPrompt: string, userMessage: string): Promise<string> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!res.ok) {
    throw new Error(`Anthropic API error: ${res.status}`);
  }

  const data = await res.json();
  return data.content[0].text as string;
}

export const aiService = {
  async summarizeConversation(messages: Message[], patientName: string): Promise<string> {
    if (messages.length < 2) return '';
    const transcript = messages
      .map(m => `${m.senderName}: ${m.text}`)
      .join('\n');
    return callClaude(
      'You are a medical assistant AI. Summarize patient-doctor conversations concisely for the doctor. Focus on the main complaint, reported symptoms, and any key concerns the patient raised. Keep it to 2-3 short sentences. Be factual and clinical.',
      `Summarize this conversation with patient ${patientName}:\n\n${transcript}`,
    );
  },

  async getSuggestedReplies(messages: Message[], doctorName: string): Promise<string[]> {
    if (messages.length === 0) return [];
    const recent = messages.slice(-6);
    const transcript = recent.map(m => `${m.senderName}: ${m.text}`).join('\n');
    const lastPatientMsg = [...messages].reverse().find(m => m.senderName !== doctorName);
    if (!lastPatientMsg) return [];

    const raw = await callClaude(
      'You are a medical assistant AI helping a doctor reply to patients. Generate exactly 3 short, professional reply suggestions. Each must be under 20 words. Be empathetic and clear. Return ONLY a JSON array of 3 strings with no other text, like: ["reply1","reply2","reply3"]',
      `Conversation:\n${transcript}\n\nGenerate 3 reply options for the doctor. Return ONLY a JSON array.`,
    );

    try {
      const parsed = JSON.parse(raw.trim());
      if (Array.isArray(parsed)) return parsed.slice(0, 3).map(String);
    } catch {
      // try to extract array from text
      const match = raw.match(/\[[\s\S]*\]/);
      if (match) {
        try { return JSON.parse(match[0]).slice(0, 3).map(String); } catch { /* */ }
      }
    }
    return [];
  },
};
