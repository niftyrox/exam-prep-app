"use client";

import React, { useState } from "react";

interface Option {
  id: string;
  optionText: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  questionText: string;
  explanation: string | null;
  options: Option[];
}

interface Quiz {
  id: string;
  title: string;
  questions: Question[];
}

export default function Home() {
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setQuiz(null);
    setAnswers({});
    setSubmitted(false);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate the quiz.");
      }

      setQuiz(data.quiz);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const selectOption = (questionId: string, optionId: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const calculateScore = () => {
    if (!quiz) return 0;
    let correct = 0;
    quiz.questions.forEach((q) => {
      const selectedOptionId = answers[q.id];
      const selectedOption = q.options.find((o) => o.id === selectedOptionId);
      if (selectedOption?.isCorrect) {
        correct++;
      }
    });
    return correct;
  };

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-8 min-h-screen">
      <header className="space-y-2 border-b pb-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-950">Exam Prep Assistant</h1>
        <p className="text-gray-600">Enter your course materials below to auto-generate a practice test.</p>
      </header>

      <section className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label htmlFor="notes" className="block text-sm font-semibold text-gray-700 mb-2">
              Course Material / Notes
            </label>
            <textarea
              id="notes"
              className="w-full min-h-[150px] p-3 text-gray-900 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              placeholder="Paste your syllabus notes, paragraphs, or reference text here (at least 50 characters)..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {error && <p className="text-red-600 text-sm font-medium">{error}</p>}

          <button
            type="submit"
            disabled={isLoading || notes.length < 50}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-md transition-colors shadow-sm"
          >
            {isLoading ? "Generating with AI..." : "Generate Practice Quiz"}
          </button>
        </form>
      </section>

      {quiz && (
        <section className="space-y-6">
          <div className="border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-900">{quiz.title}</h2>
          </div>

          <div className="space-y-6">
            {quiz.questions.map((q, qIdx) => {
              const selectedOptionId = answers[q.id];

              return (
                <div key={q.id} className="p-6 bg-white border border-gray-200 rounded-lg space-y-4 shadow-sm">
                  <h3 className="font-semibold text-base text-gray-900">
                    {qIdx + 1}. {q.questionText}
                  </h3>

                  <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                    {q.options.map((option) => {
                      const isSelected = selectedOptionId === option.id;
                      let btnStyle = "border-gray-300 text-gray-700 hover:bg-gray-50";

                      if (isSelected) {
                        btnStyle = "border-blue-500 ring-2 ring-blue-500 bg-blue-50 text-blue-900";
                      }

                      if (submitted) {
                        if (option.isCorrect) {
                          btnStyle = "border-green-500 bg-green-50 text-green-950 font-semibold";
                        } else if (isSelected && !option.isCorrect) {
                          btnStyle = "border-red-500 bg-red-50 text-red-950";
                        } else {
                          btnStyle = "border-gray-200 text-gray-400 opacity-60";
                        }
                      }

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => selectOption(q.id, option.id)}
                          disabled={submitted}
                          className={`p-3 text-left border rounded-md transition-all text-sm ${btnStyle}`}
                        >
                          {option.optionText}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && q.explanation && (
                    <div className="mt-3 p-4 bg-gray-50 text-xs text-gray-700 rounded border border-gray-200 leading-relaxed">
                      <strong>Feedback:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                disabled={Object.keys(answers).length !== quiz.questions.length}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-md transition-colors shadow-sm text-sm"
              >
                Submit Answers
              </button>
            </div>
          ) : (
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h4 className="text-base font-bold text-slate-900">Quiz Completed</h4>
                <p className="text-sm text-slate-600">
                  You answered {calculateScore()} of {quiz.questions.length} questions correctly (
                  {Math.round((calculateScore() / quiz.questions.length) * 100)}%).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded text-sm transition-colors"
              >
                Reset Progress
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}