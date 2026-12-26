import { useState } from 'react';
import './App.css';


type Task = {
  id: string;
  title: string;
  assignee: string | null;
  deadline: string | null;
};

type AnalysisResult = {
  summary: string;
  tasks: Task[];
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';


function App() {
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const analyzeMeeting = async () => {
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/meetings/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transcript }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Не удалось обработать встречу.');
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Произошла неизвестная ошибка.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app">
      <header className="header">
        <div className="logo">MeetBrief</div>
        <span className="header-caption">AI meeting assistant</span>
      </header>

      <section className="hero">
        <p className="eyebrow">MEETINGS MADE CLEAR</p>
        <h1>Встречи заканчиваются.<br />Важное остается.</h1>
        <p className="subtitle">
          Вставьте расшифровку встречи — получите краткое содержание
          и список задач с ответственными и сроками.
        </p>
      </section>

      <section className="workspace">
        <div className="section-heading">
          <div>
            <h2>Расшифровка встречи</h2>
            <p>Вставьте текст разговора для анализа</p>
          </div>
          <span className="counter">{transcript.length} / 50000</span>
        </div>

        <textarea
          value={transcript}
          onChange={(event) => setTranscript(event.target.value)}
          placeholder="Анна: Нам нужно подготовить макет главной страницы...

Михаил: Я возьму эту задачу. Постараюсь закончить до 28 декабря..."
          maxLength={50000}
          disabled={loading}
        />

        <div className="form-footer">
          <span>Минимум 20 символов</span>
          <button
            onClick={analyzeMeeting}
            disabled={loading || transcript.trim().length < 20}
          >
            {loading ? 'Анализируем...' : 'Анализировать встречу'}
            {!loading && <span>→</span>}
          </button>
        </div>

        {error && (
          <div className="error-message">
            <strong>Не удалось выполнить анализ</strong>
            <p>{error}</p>
            <button onClick={analyzeMeeting}>Попробовать снова</button>
          </div>
        )}
      </section>

      {result && (
        <section className="results">
          <div className="results-heading">
            <p className="eyebrow">MEETING RESULTS</p>
            <h2>Результаты встречи</h2>
          </div>

          <div className="result-card">
            <h3>Краткое содержание</h3>
            <p>{result.summary}</p>
          </div>

          <div className="result-card">
            <h3>Список задач ({result.tasks.length})</h3>

            {result.tasks.length === 0 ? (
              <p className="empty-state">Задачи не найдены.</p>
            ) : (
              <div className="task-list">
                {result.tasks.map((task) => (
                  <article className="task" key={task.id}>
                    <h4>{task.title}</h4>
                    <div className="task-meta">
                      <span>
                        Исполнитель: {task.assignee ?? 'Отсутствует'}
                      </span>
                      <span>
                        Срок: {task.deadline ?? 'Отсутствует'}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <footer className="footer">
        MeetBrief — Meeting intelligence, simplified.
      </footer>
    </main>
  );
}

export default App;
