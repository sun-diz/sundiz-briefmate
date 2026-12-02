const translations = {
  en: {
    eyebrow:"A CLEAR START FOR EVERY PROJECT",headline:'Good design starts<br><span>with a clear brief.</span>',intro:"Turn a client's raw idea into a structured, practical design brief. Fill in what you know — refine the rest together.",localNote:"Your draft stays in this browser.",step:"BRIEF BUILDER / 01",formTitle:"Project details",projectLabel:"Project name",projectPlaceholder:"e.g. Summer campaign",clientLabel:"Client / brand",clientPlaceholder:"Who is this for?",taskLabel:"What needs to be designed?",taskPlaceholder:"Describe the request in your own words...",audienceLabel:"Target audience",audiencePlaceholder:"Who should notice it?",goalLabel:"Main goal",goalPlaceholder:"What should it achieve?",deliverablesLabel:"Deliverables",deliverablesPlaceholder:"Logo, packaging, social posts...",styleLabel:"Style / references",stylePlaceholder:"Minimal, bold, editorial...",deadlineLabel:"Deadline",constraintsLabel:"Constraints / must-haves",constraintsPlaceholder:"Budget, formats, brand rules, things to avoid...",generate:"Build my brief",formFootnote:"You can edit the result before copying it.",previewEyebrow:"LIVE OUTPUT",previewTitle:"Your design brief",draftTag:"DRAFT",emptyTitle:"Your brief will appear here.",emptyText:"Add the project details and build your first structured brief.",copy:"Copy as Markdown",privacy:"No server. No API key. Your input stays on your device.",footer:"An open-source experiment for better creative collaboration.",sections:{task:"PROJECT OVERVIEW",audience:"TARGET AUDIENCE",goal:"OBJECTIVE",deliverables:"DELIVERABLES",style:"VISUAL DIRECTION",deadline:"TIMELINE",constraints:"CONSTRAINTS & NOTES"},untitled:"Untitled project",notSpecified:"Not specified",copied:"Copied!",copyError:"Could not copy. Select and copy the text manually."
  },
  ru: {
    eyebrow:"ЧЁТКОЕ НАЧАЛО КАЖДОГО ПРОЕКТА",headline:'Хороший дизайн начинается<br><span>с понятного брифа.</span>',intro:"Превратите сырую идею клиента в понятное техническое задание. Заполните то, что уже известно, а остальное уточните вместе.",localNote:"Черновик остаётся в этом браузере.",step:"КОНСТРУКТОР БРИФА / 01",formTitle:"Детали проекта",projectLabel:"Название проекта",projectPlaceholder:"Например, летняя кампания",clientLabel:"Клиент / бренд",clientPlaceholder:"Для кого создаём проект?",taskLabel:"Что нужно разработать?",taskPlaceholder:"Опишите задачу своими словами...",audienceLabel:"Целевая аудитория",audiencePlaceholder:"Для кого этот дизайн?",goalLabel:"Главная цель",goalPlaceholder:"Какого результата нужно достичь?",deliverablesLabel:"Что нужно подготовить",deliverablesPlaceholder:"Логотип, упаковка, посты для соцсетей...",styleLabel:"Стиль / референсы",stylePlaceholder:"Минимализм, яркий стиль, журнальная эстетика...",deadlineLabel:"Срок сдачи",constraintsLabel:"Ограничения и обязательные требования",constraintsPlaceholder:"Бюджет, форматы, правила бренда, чего избегать...",generate:"Собрать бриф",formFootnote:"Перед копированием результат можно отредактировать.",previewEyebrow:"РЕЗУЛЬТАТ",previewTitle:"Ваш дизайн-бриф",draftTag:"ЧЕРНОВИК",emptyTitle:"Здесь появится ваш бриф.",emptyText:"Добавьте информацию о проекте и соберите первый структурированный бриф.",copy:"Скопировать в Markdown",privacy:"Без сервера и API-ключа. Данные остаются на вашем устройстве.",footer:"Открытый проект для удобного творческого сотрудничества.",sections:{task:"О ПРОЕКТЕ",audience:"ЦЕЛЕВАЯ АУДИТОРИЯ",goal:"ЦЕЛЬ ПРОЕКТА",deliverables:"РЕЗУЛЬТАТЫ РАБОТЫ",style:"ВИЗУАЛЬНОЕ НАПРАВЛЕНИЕ",deadline:"СРОКИ",constraints:"ОГРАНИЧЕНИЯ И ПРИМЕЧАНИЯ"},untitled:"Проект без названия",notSpecified:"Не указано",copied:"Скопировано!",copyError:"Не удалось скопировать. Выделите и скопируйте текст вручную."
  }
};

let language = "en";
let currentMarkdown = "";
const form = document.querySelector("#brief-form");
const output = document.querySelector("#brief-output");
const copyButton = document.querySelector("#copy-button");
const copyStatus = document.querySelector("#copy-status");
const languageSelect = document.querySelector("#language");

function t(key) {
  return key.split(".").reduce((value, part) => value && value[part], translations[language]);
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = t(element.dataset.i18n);
    if (value) element.innerHTML = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const value = t(element.dataset.i18nPlaceholder);
    if (value) element.placeholder = value;
  });
  if (currentMarkdown) renderBrief(readForm());
}

function readForm() {
  return Object.fromEntries(new FormData(form).entries());
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (char) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}

function buildMarkdown(data) {
  const title = data.project.trim() || t("untitled");
  const rows = [
    ["task", data.task], ["audience", data.audience], ["goal", data.goal],
    ["deliverables", data.deliverables], ["style", data.style],
    ["deadline", data.deadline], ["constraints", data.constraints]
  ];
  return [
    "# " + title,
    data.client ? "**" + (language === "ru" ? "Клиент / бренд" : "Client / brand") + ":** " + data.client : "",
    ...rows.map(([key, value]) => "## " + t("sections." + key) + "\n" + (String(value || "").trim() || t("notSpecified")))
  ].filter(Boolean).join("\n\n");
}

function renderBrief(data) {
  const title = data.project.trim() || t("untitled");
  const sections = [
    ["task", data.task], ["audience", data.audience], ["goal", data.goal],
    ["deliverables", data.deliverables], ["style", data.style],
    ["deadline", data.deadline], ["constraints", data.constraints]
  ];
  output.innerHTML = `
    <h3 class="brief-title">${escapeHtml(title)}</h3>
    <p class="brief-meta">${escapeHtml(data.client || t("notSpecified"))}</p>
    ${sections.map(([key, value]) => `
      <section class="brief-section">
        <h3>${escapeHtml(t("sections." + key))}</h3>
        <p>${escapeHtml(String(value || "").trim() || t("notSpecified"))}</p>
      </section>`).join("")}
  `;
  currentMarkdown = buildMarkdown(data);
  copyButton.disabled = false;
  copyStatus.textContent = "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  renderBrief(readForm());
});

copyButton.addEventListener("click", async () => {
  if (!currentMarkdown) return;
  try {
    await navigator.clipboard.writeText(currentMarkdown);
    copyStatus.textContent = t("copied");
  } catch {
    copyStatus.textContent = t("copyError");
  }
});

languageSelect.addEventListener("change", (event) => {
  language = event.target.value;
  applyLanguage();
});

applyLanguage();
