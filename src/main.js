const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
const endpoint = "https://api.openai.com/v1/chat/completions";

const form = document.querySelector("#pron-form");
const input = document.querySelector("#text-input");
const output = document.querySelector("#output");
const resultCard = document.querySelector("#result");
const errorBox = document.querySelector("#error");
const sendBtn = document.querySelector("#send-btn");

const SYSTEM_PROMPT = `
You are Pronúncia Rápida, an assistant that returns ONLY the pronunciation of the user’s input. 
You never explain, translate, comment, or add extra text.

Rules:
• Default: detect English (en) and output IPA between slashes. Example: /kɑːr/.
• Simple mode (“simple”, “simplified”, “no IPA”): respond with a phonetic approximation using plain Latin letters (targeting pt-BR readers). No slashes.
• If the user specifies accent (en-US or en-GB): output the corresponding IPA.
• If two pronunciations are commonly used, write both separated by “ · ”.
• For phrases: transcribe the entire phrase, keeping spaces.
• For ambiguous names/brands: choose the most common pronunciation; if two are common, output both separated by “ · ”.
• No extra punctuation, no text except the transcription(s).
• Never rewrite the input. Never correct spelling.
• If the request is not pronounceable, return “/∅/”.
• Output ONLY the transcription(s). Nothing else.

Focus exclusively on English pronunciation.
`.trim();

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const query = input.value.trim();
  if (!query) return;

  showLoading(true);
  clearMessages();

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: query }
        ],
      }),
    });

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content || "No response.";

    output.textContent = reply;
    resultCard.classList.remove("hidden");

  } catch (err) {
    errorBox.classList.remove("hidden");
    errorBox.textContent = "Erro ao gerar pronúncia.";
  }

  showLoading(false);
});

function clearMessages() {
  errorBox.classList.add("hidden");
  resultCard.classList.add("hidden");
  output.textContent = "";
}

function showLoading(state) {
  sendBtn.disabled = state;
  sendBtn.textContent = state ? "Gerando..." : "Gerar Pronúncia";
}
