# GradeTheGrader

Multi-judge AI output evaluation — four parallel Gemini Flash personas score pasted text against a rubric.

**War Council** was used to *build* this project; it is **not** a runtime dependency. Conceptually adjacent to multi-model debate, but this app is a lightweight single-purpose evaluator.

## Stack

- React + Vite (SPA)
- Gemini 2.5 Flash (4 parallel `Promise.all` calls)
- Recharts (radar + matrix context)
- localStorage (saved sessions)

## Setup

```bash
cd D:/grade-the-grader
cp .env.example .env
# Add VITE_GEMINI_API_KEY from https://aistudio.google.com/apikey
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Judges

| Persona | Lens |
|---------|------|
| Pedantic Professor | Precision, penalizes vagueness |
| Pragmatic Engineer | Usefulness, actionability |
| Creative Director | Originality, voice |
| Devil's Advocate | Flaws, gaps, risks |

## Features

- Preset rubrics: Code Quality, Essay Clarity, Factual Accuracy, Creative Writing
- Custom rubric (comma/newline criteria)
- Side-by-side score matrix + consensus column
- Disagreement delta (red when judges diverge)
- Radar chart per judge
- Highlighted top dissenting opinion
- **Copy JSON** for eval pipelines
- Session history in localStorage

## Dev notes

Judge system prompts live in `src/data/judges.js` — tune these with War Council persona stress-tests against known-good/bad samples.
