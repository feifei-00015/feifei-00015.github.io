const galleries = {
  mood: [
    ["../assets/mood/mood-chat.webp", "对话与情绪记录"],
    ["./media/mood-calendar.webp", "情绪日历与每日回顾"],
    ["./media/mood-planning.webp", "今日计划与长期进度"],
    ["../assets/mood/mood-memory-index.webp", "事件回忆录与故事索引"],
    ["../assets/mood/mood-event-detail.webp", "事件详情与回忆整理"],
    ["../assets/mood/mood-focus-timer.webp", "专注计时器"],
    ["../assets/mood/mood-postcards.webp", "个人邮票收藏"],
    ["./media/mood-login.webp", "列车登录页"],
    ["./media/mood-cover.webp", "日记桌面"],
    ["./media/mood-context-flow.webp", "设计图 · 从记录到长期记忆"],
    ["./media/mood-rag.webp", "流程图 · 对话中的记忆检索"],
  ],
  "what-if": [
    ["./media/story-input.webp", "绘本投稿 · 写下经历与假设"],
    ["./media/story-map.webp", "绘本投稿 · 查看不同结局"],
    ["./media/story-example.webp", "内置示例 · 重新开始一次对话"],
    ["./media/story-path.webp", "内置示例 · 回看一条故事线"],
  ],
  prompt: [
    ["./media/prompt-delivery.png", "定时投递 · 选择会话、平台与发送频率"],
    ["./media/prompt-version-tree.webp", "从周报模板创建版本分支"],
    ["./media/prompt-diff.webp", "逐行对照两个版本"],
    ["./media/prompt-split.webp", "并排编辑多条提示词"],
    ["./media/prompt-workbench.webp", "工作台组合指令与输出格式"],
    ["./media/prompt-fields.webp", "替换占位符并预览结果"],
    ["./media/prompt-wheel.webp", "在 Word 中唤出快捷球"],
    ["./media/prompt-windows.webp", "Windows · 版本树与编辑器"],
    ["./media/prompt-light.webp", "Windows · 浅色主题"],
  ],
};

const detail = document.querySelector("#projectDetail");
const content = document.querySelector("#projectContent");
const viewer = document.querySelector("#imageViewer");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

detail.querySelector("button").onclick = () => detail.close();
viewer.querySelector("button").onclick = () => viewer.close();
viewer.onclick = (event) => {
  if (event.target === viewer) viewer.close();
};
detail.onclose = () => {
  content.querySelector("video")?.pause();
  content.replaceChildren();
  document.body.classList.remove("mood-detail-open");
};

function buildGallery(images) {
  const grid = content.querySelector(".gallery-grid");
  const [prev, next] = viewer.querySelectorAll("figcaption button");
  let current = 0;
  const showImage = (index) => {
    current = (index + images.length) % images.length;
    const [src, label] = images[current];
    const full = viewer.querySelector("img");
    full.src = src;
    full.alt = label;
    viewer.querySelector("figcaption span").textContent = (current + 1) + " / " + images.length + "　" + label;
  };
  prev.onclick = () => showImage(current - 1);
  next.onclick = () => showImage(current + 1);
  viewer.onkeydown = (event) => {
    if (event.key === "ArrowLeft") prev.click();
    if (event.key === "ArrowRight") next.click();
  };
  images.forEach(([src, label], index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.setAttribute("aria-label", "放大查看 · " + label);
    const image = new Image();
    image.alt = label;
    image.loading = "lazy";
    image.decoding = "async";
    image.src = src;
    const caption = document.createElement("span");
    caption.textContent = label;
    card.append(image, caption);
    card.onclick = () => {
      showImage(index);
      viewer.showModal();
    };
    grid.append(card);
  });
}

function openProject(key) {
  if (detail.open) return;
  content.replaceChildren(document.getElementById(key + "-content").content.cloneNode(true));
  content.querySelector("h2").id = "projectTitle";
  content.querySelectorAll("img[data-src]").forEach((image) => {
    image.src = image.dataset.src;
  });
  const video = content.querySelector("video");
  if (video) video.poster = video.dataset.poster;
  buildGallery(galleries[key]);
  document.body.classList.add("mood-detail-open");
  detail.showModal();
  detail.scrollTop = 0;
  const chapter = content.querySelector("[data-seek]");
  if (chapter && video) {
    chapter.onclick = () => {
      video.currentTime = Number(chapter.dataset.seek);
      video.play().catch(() => video.focus());
    };
  }
  if (!video?.controls && !reducedMotion.matches && !navigator.connection?.saveData) {
    video?.play().catch(() => {});
  }
}

document.querySelectorAll(".work[data-project]").forEach((button) => {
  const preview = button.querySelector(".work-preview");
  let timer;

  function stopPreview() {
    clearTimeout(timer);
    preview.classList.remove("is-playing");
    preview.pause();
  }

  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch" || detail.open || reducedMotion.matches || navigator.connection?.saveData) return;
    timer = setTimeout(() => {
      preview.src ||= preview.dataset.src;
      preview.muted = true;
      if (preview.readyState) preview.currentTime = 0;
      preview.play().catch(() => {});
    }, 100);
  });
  preview.addEventListener("playing", () => {
    if (!preview.paused) preview.classList.add("is-playing");
  });
  button.addEventListener("pointerleave", stopPreview);
  button.addEventListener("pointercancel", stopPreview);
  button.addEventListener("click", () => {
    stopPreview();
    openProject(button.dataset.project);
  });
});
