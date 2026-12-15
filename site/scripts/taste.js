export function initTaste(getPlaybackState) {
  const tastePage = document.querySelector("#tastePage");
  let tasteEffectLoading = null;
  const tastePrevious = document.querySelector("#tastePrevious");
  const tasteNext = document.querySelector("#tasteNext");
  const tasteWord = document.querySelector("#tasteWord");
  const tasteKeywords = document.querySelector("#tasteKeywords");
  const tasteKeywordGroups = document.querySelector("#tasteKeywordGroups");
  const keywordSets = {
    Movie: [
      { label: "Directors", values: ["Christopher Nolan", "Denis Villeneuve", "Ang Lee"] },
      { label: "Genres", values: ["Science Fiction", "Mystery", "Epic", "Historical"] },
    ],
    "TV Show": [
      { label: "Networks & Streamers", values: ["HBO", "Netflix", "Apple TV+"] },
      { label: "Genres", values: ["Crime", "Science Fiction", "Mystery", "Comedy", "Medieval Epic"] },
    ],
    Book: [
      { label: "Subjects", values: ["Economics", "History", "Politics", "Philosophy", "Biography", "Practical Guides"] },
    ],
    Life: [
      { label: "", values: ["Cool Tones", "Black", "Silence", "ENTJ", "Calm", "Restraint"] },
    ],
  };
  let activeKeywordSet = "";
  const renderTasteKeywords = (word) => {
    const groups = keywordSets[word];
    if (!groups || word === activeKeywordSet) return;
    activeKeywordSet = word;
    tasteKeywordGroups.classList.toggle("is-single", groups.length === 1);
    tasteKeywordGroups.innerHTML = groups.map(({ label, values }) => `
      <section class="taste-keyword-group">
        ${label ? `<h3>${label}</h3>` : ""}
        <ul>${values.map((value) => `<li>${value}</li>`).join("")}</ul>
      </section>
    `).join("");
  };
  renderTasteKeywords(tasteWord.textContent.trim());
  new MutationObserver(() => {
    const swapping = tasteWord.classList.contains("swapping");
    tasteKeywords.classList.toggle("is-changing", swapping);
    if (!swapping) renderTasteKeywords(tasteWord.textContent.trim());
  }).observe(tasteWord, { attributes: true, attributeFilter: ["class"], childList: true });
  let tasteEffect = null;
  tastePrevious.addEventListener("click", () => tasteEffect?.changeCategory(-1));
  tasteNext.addEventListener("click", () => tasteEffect?.changeCategory(1));

  const showTasteEffect = () => {
    if (tasteEffect) {
      tasteEffect.setVisible(true);
      return;
    }
    if (tasteEffectLoading) return;
    tasteEffectLoading = import("./taste-effect.js").then(({ mount }) => {
      tasteEffect = mount(
        document.querySelector("#tasteCanvas"),
        tasteWord,
      );
      const rect = tastePage.getBoundingClientRect();
      tasteEffect.setVisible(
        getPlaybackState() === "ended" &&
          rect.bottom > 0 && rect.top < innerHeight,
      );
    });
  };

  return {
    showTasteEffect,
    setVisible(visible) { tasteEffect?.setVisible(visible); },
  };
}
