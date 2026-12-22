import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const app = express();
app.use(cors()); app.use(express.json({ limit: '1mb' }));
app.post('/api/summarize', async (req, res) => {
  const transcript = typeof req.body?.transcript === 'string' ? req.body.transcript.trim() : '';
  if (!transcript) return res.status(400).json({ error: 'Добавьте текст встречи, чтобы начать.' });
  if (transcript.length > 30000) return res.status(413).json({ error: 'Текст слишком длинный. Максимум — 30 000 символов.' });
  const baseURL = process.env.LLM_BASE_URL;
  const localMode = Boolean(baseURL);
  if (!localMode && !process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'Не настроена модель. Для платного API задайте OPENAI_API_KEY; для бесплатной локальной модели запустите Ollama и задайте LLM_BASE_URL=http://localhost:11434/v1 в .env.' });
  try {
    const client = new OpenAI({ apiKey: localMode ? (process.env.LLM_API_KEY || 'ollama') : process.env.OPENAI_API_KEY, ...(baseURL ? { baseURL } : {}) });
    const completion = await client.chat.completions.create({ model: process.env.LLM_MODEL || process.env.OPENAI_MODEL || 'gpt-4.1-mini', temperature: 0.1, max_tokens: 1200, response_format: { type: 'json_object' }, messages: [
      { role: 'system', content: 'Верни только корректный JSON без Markdown: {"summary":"...","tasks":[{"title":"...","owner":null,"deadline":null}]}. Кратко перескажи встречу на русском. Каждая задача содержит title, owner и deadline; owner/deadline — строка или null. Указывай ответственных и сроки только если они названы. Не считай дату выпуска продукта сроком задачи. Если задач нет, верни tasks: [].' },
      { role: 'user', content: `Сделай короткое резюме (до 3 предложений) и выдели конкретные задачи из текста встречи:\n\n${transcript}` }
    ] });
    const content = completion.choices[0]?.message?.content?.trim() || '';
    const cleanContent = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const result = JSON.parse(cleanContent);
    if (typeof result.summary !== 'string' || !Array.isArray(result.tasks)) throw new Error('Invalid model response');
    res.json({ summary: result.summary, tasks: result.tasks.map(t => ({ title: String(t.title || ''), owner: t.owner ? String(t.owner) : null, deadline: t.deadline ? String(t.deadline) : null })).filter(t => t.title) });
  } catch (error) {
    console.error('Summarization failed:', error.status || '', error.message);
    let message = 'Не получилось обработать встречу. Проверьте соединение и попробуйте ещё раз.';
    if (error.status === 401) message = 'Провайдер отклонил ключ API. Проверьте OPENAI_API_KEY в .env.';
    else if (error.status === 404) message = 'Указанная модель не найдена. Проверьте LLM_MODEL или OPENAI_MODEL.';
    else if (error.status === 429) message = 'У провайдера закончился доступный лимит запросов или средств.';
    else if (localMode && (error.code === 'ECONNREFUSED' || error.cause?.code === 'ECONNREFUSED')) message = 'Локальная модель не отвечает. Убедитесь, что Ollama запущена и модель скачана.';
    res.status(502).json({ error: message });
  }
});
const __dirname = path.dirname(fileURLToPath(import.meta.url));
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get('/{*path}', (_req, res) => res.sendFile(path.join(__dirname, '../dist/index.html')));
}
export default app;
if (!process.env.VERCEL) {
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`Meetbrief API listening on ${port}`));
}
