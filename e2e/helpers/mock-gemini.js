/** Fake judge scores for Playwright — no real API key needed. */
export const MOCK_JUDGE_RESPONSE = JSON.stringify([
  { criterion: "Readability", score: 7, justification: "Clear structure but some vague phrases." },
  { criterion: "Correctness", score: 6, justification: "Algorithm claim is shaky for large n." },
  { criterion: "Efficiency", score: 4, justification: "O(n^2) is not acceptable at scale." },
  { criterion: "Maintainability", score: 8, justification: "Easy to follow control flow." },
]);

export async function installGeminiMock(page) {
  await page.route("**/generativelanguage.googleapis.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        candidates: [
          {
            content: {
              parts: [{ text: MOCK_JUDGE_RESPONSE }],
            },
          },
        ],
      }),
    });
  });
}
