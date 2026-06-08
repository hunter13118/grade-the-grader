export const PRESET_RUBRICS = {
  code_quality: {
    id: "code_quality",
    label: "Code Quality",
    criteria: ["Readability", "Correctness", "Efficiency", "Maintainability"],
  },
  essay_clarity: {
    id: "essay_clarity",
    label: "Essay Clarity",
    criteria: ["Thesis", "Structure", "Evidence", "Style"],
  },
  factual_accuracy: {
    id: "factual_accuracy",
    label: "Factual Accuracy",
    criteria: ["Verifiability", "Sources", "Precision", "Bias"],
  },
  creative_writing: {
    id: "creative_writing",
    label: "Creative Writing",
    criteria: ["Voice", "Originality", "Imagery", "Pacing"],
  },
};

export function parseCustomRubric(text) {
  return text
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
