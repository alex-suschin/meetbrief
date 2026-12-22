import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Check,
  CircleCheck,
  Clock3,
  Copy,
  FileText,
  ListTodo,
  LoaderCircle,
  RotateCcw,
  Sparkles,
  WandSparkles,
} from 'lucide-react';
import './style.css';
const sample =
  'Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борис проверит форму. Ещё обсудили, что сначала соберём обратную связь от пяти пользователей и после этого решим, какие улучшения войдут в следующий релиз.';
function App() {
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  async function copyText(key, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(''), 1800);
    } catch {
      setError('Не удалось скопировать текст. Проверьте разрешение браузера на буфер обмена.');
    }
  }
  async function summarize() {
    if (!transcript.trim()) {
      setError('Вставьте текст встречи — и я соберу главное.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Не удалось обработать встречу. Попробуйте ещё раз.');
      setResult(data);
    } catch (e) {
      setError(e.message || 'Не удалось связаться с сервером. Проверьте соединение и повторите попытку.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="page">
      <header className="topbar">
        <a
          className="brand"
          href="#top"
        >
          <span className="brand-icon">
            <AudioLines size={18} />
          </span>
          meetbrief<span className="brand-dot">.</span>
        </a>
        <div className="top-right">
          <span className="status-dot" /> ваш тихий помощник после встречи <span className="top-sep">·</span>
          <span>01 / 01</span>
        </div>
      </header>
      <section
        className="hero"
        id="top"
      >
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> МЕНЬШЕ ШУМА. БОЛЬШЕ ЯСНОСТИ.
          </div>
          <h1>
            Хорошая встреча
            <br />
            оставляет <em>след.</em>
          </h1>
          <p className="hero-desc">
            Превратите длинный разговор в ясные договорённости.
            <br className="desktop" /> Коротко, точно и с ответственными.
          </p>
        </div>
        <div className="hero-side">
          <div className="orbit">
            <div className="orbit-center">
              <AudioLines size={24} />
            </div>
            <span className="orbit-node node-a">
              <FileText size={15} />
            </span>
            <span className="orbit-node node-b">
              <ListTodo size={15} />
            </span>
            <span className="orbit-node node-c">
              <Sparkles size={14} />
            </span>
          </div>
          <span className="orbit-caption">слова → смысл → действие</span>
        </div>
        <div className="hero-rule">
          <span>01</span>
          <div />
          <span>ОТ РАСШИФРОВКИ К ПЛАНУ</span>
        </div>
      </section>
      <section className="workspace">
        <div className="section-heading">
          <div>
            <span className="step">ШАГ 01</span>
            <h2>Начнём с разговора</h2>
          </div>
          <span className="privacy">
            <span className="privacy-dot" /> только по вашему запросу
          </span>
        </div>
        <div className="editor-card">
          <div className="card-top">
            <div className="card-label">
              <span className="label-icon">
                <FileText size={15} />
              </span>
              <div>
                <strong>Расшифровка встречи</strong>
                <small>Вставьте заметки или полный текст разговора</small>
              </div>
            </div>
            <button
              className="sample-link"
              onClick={() => {
                setTranscript(sample);
                setError('');
                setResult(null);
              }}
            >
              Попробовать пример <ArrowUpRight size={14} />
            </button>
          </div>
          <textarea
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              setError('');
            }}
            placeholder="Вставьте сюда текст встречи…"
            maxLength={30000}
            aria-label="Текст встречи"
          />
          <div className="editor-bottom">
            <span>{transcript.length.toLocaleString('ru-RU')} / 30 000 символов</span>
            <span>⌘ ↵</span>
          </div>
        </div>
        {error && (
          <div
            className="error-box"
            role="alert"
          >
            <span>!</span>
            <div>{error}</div>
            {transcript.trim() && (
              <button onClick={summarize}>
                <RotateCcw size={14} /> Повторить
              </button>
            )}
          </div>
        )}
        <div className="action-row">
          <span className="hint">
            <WandSparkles size={15} /> Только факты. Никаких придуманных сроков.
          </span>
          <button
            className="primary"
            onClick={summarize}
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle
                  className="spin"
                  size={17}
                />{' '}
                Собираю главное…
              </>
            ) : (
              <>
                Собрать резюме <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </section>
      {(result || loading) && (
        <section
          className="results"
          aria-live="polite"
        >
          <div className="section-heading">
            <div>
              <span className="step">ШАГ 02</span>
              <h2>Суть, которую стоит унести</h2>
            </div>
            {result && (
              <span className="done">
                <CircleCheck size={15} /> готово
              </span>
            )}
          </div>
          {loading ? (
            <div className="loading-card">
              <span className="loading-glyph">
                <LoaderCircle size={22} />
              </span>
              <div>
                <strong>Разбираю договорённости</strong>
                <span>Отделяю решения от задач и сохраняю контекст…</span>
              </div>
              <div className="loading-bars">
                <i />
                <i />
                <i />
              </div>
            </div>
          ) : (
            <div className="result-grid">
              <article className="result-card summary-card">
                <div className="result-title">
                  <span className="result-icon lilac">
                    <Sparkles size={16} />
                  </span>
                  <div>
                    <span>КОРОТКО О ГЛАВНОМ</span>
                    <strong>Резюме встречи</strong>
                  </div>
                  <button className="copy-button" onClick={() => copyText('summary', result.summary)} aria-label="Скопировать резюме" title="Скопировать резюме">
                    {copied === 'summary' ? <><Check size={14} /> Скопировано</> : <><Copy size={14} /> Скопировать</>}
                  </button>
                </div>
                <p>{result.summary}</p>
                <div className="card-foot">
                  <span /> собрано из вашей расшифровки
                </div>
              </article>
              <article className="result-card tasks-card">
                <div className="result-title">
                  <span className="result-icon mint">
                    <ListTodo size={16} />
                  </span>
                  <div>
                    <span>СЛЕДУЮЩИЕ ШАГИ</span>
                    <strong>
                      Задачи <b>{result.tasks.length.toString().padStart(2, '0')}</b>
                    </strong>
                  </div>
                  {result.tasks.length > 0 && <button className="copy-button" onClick={() => copyText('tasks', result.tasks.map(t => `• ${[t.owner, t.title].filter(Boolean).join(' — ')}${t.deadline ? ` (срок: ${t.deadline})` : ''}`).join('\n'))} aria-label="Скопировать задачи" title="Скопировать задачи">
                    {copied === 'tasks' ? <><Check size={14} /> Скопировано</> : <><Copy size={14} /> Скопировать</>}
                  </button>}
                </div>
                {result.tasks.length ? (
                  <div className="task-list">
                    {result.tasks.map((t, i) => (
                      <div
                        className="task"
                        key={i}
                      >
                        <span className="task-check">
                          <Check size={13} />
                        </span>
                        <div className="task-main">
                          <p>{t.title}</p>
                          <div className="task-meta">
                            {t.owner && <span>{t.owner}</span>}
                            {t.owner && t.deadline && <i />}
                            {t.deadline && (
                              <span className="deadline">
                                <Clock3 size={12} />
                                {t.deadline}
                              </span>
                            )}
                            {!t.owner && !t.deadline && <span>ответственный не указан</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-tasks">
                    <span>✳</span>
                    <strong>Задач не обнаружено</strong>
                    <p>На встрече не обсуждали конкретные следующие шаги.</p>
                  </div>
                )}
              </article>
            </div>
          )}
        </section>
      )}
      <footer>
        <span>
          meetbrief<span className="brand-dot">.</span>
        </span>
        <span>Слова становятся делом.</span>
        <span>
          СДЕЛАНО С ВНИМАНИЕМ <span className="footer-spark">✳</span>
        </span>
      </footer>
    </main>
  );
}
createRoot(document.getElementById('root')).render(<App />);
