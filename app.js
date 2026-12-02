const translations = {
  en: {
    eyebrow:"A CLEAR START FOR EVERY PROJECT",
    headline:'Good design starts<br><span>with a clear brief.</span>',
    intro:"Turn a client's raw idea into a structured, practical design brief. Fill in what you know — refine the rest together.",
    localNote:"Your draft stays in this browser.",
    workspaceEyebrow:"YOUR WORKSPACE",workspaceTitle:"Projects",workspaceHint:"Your projects are saved in this browser.",
    projectListLabel:"Saved projects",newProject:"New project",deleteProject:"Delete",
    saved:"Saved on this device",saveError:"Could not save in this browser. Check storage settings.",
    confirmDelete:"Delete this project from this browser?",untitledProject:"Untitled project",
    step:"BRIEF BUILDER / 01",formTitle:"Project details",
    projectLabel:"Project name",projectPlaceholder:"e.g. Summer campaign",
    clientLabel:"Client / brand",clientPlaceholder:"Who is this for?",
    taskLabel:"What needs to be designed?",taskPlaceholder:"Describe the request in your own words...",
    audienceLabel:"Target audience",audiencePlaceholder:"Who should notice it?",
    goalLabel:"Main goal",goalPlaceholder:"What should it achieve?",
    deliverablesLabel:"Deliverables",deliverablesPlaceholder:"Logo, packaging, social posts...",
    styleLabel:"Style / references",stylePlaceholder:"Minimal, bold, editorial...",
    deadlineLabel:"Deadline",constraintsLabel:"Constraints / must-haves",
    constraintsPlaceholder:"Budget, formats, brand rules, things to avoid...",
    generate:"Build my brief",formFootnote:"You can edit the result before copying it.",
    previewEyebrow:"LIVE OUTPUT",previewTitle:"Your design brief",draftTag:"DRAFT",
    emptyTitle:"Your brief will appear here.",emptyText:"Add the project details and build your first structured brief.",
    copy:"Copy as Markdown",privacy:"No server. No API key. Your input stays on your device.",
    footer:"An open-source experiment for better creative collaboration.",
    sections:{task:"PROJECT OVERVIEW",audience:"TARGET AUDIENCE",goal:"OBJECTIVE",deliverables:"DELIVERABLES",style:"VISUAL DIRECTION",deadline:"TIMELINE",constraints:"CONSTRAINTS & NOTES"},
    notSpecified:"Not specified",copied:"Copied!",copyError:"Could not copy. Select and copy the text manually."
  },
  ru: {
    eyebrow:"ЧЁТКОЕ НАЧАЛО КАЖДОГО ПРОЕКТА",
    headline:'Хороший дизайн начинается<br><span>с понятного брифа.</span>',
    intro:"Превратите сырую идею клиента в понятное техническое задание. Заполните то, что уже известно, а остальное уточните вместе.",
    localNote:"Черновик остаётся в этом браузере.",
    workspaceEyebrow:"ВАШЕ РАБОЧЕЕ ПРОСТРАНСТВО",workspaceTitle:"Проекты",workspaceHint:"Проекты сохраняются в этом браузере.",
    projectListLabel:"Сохранённые проекты",newProject:"Новый проект",deleteProject:"Удалить",
    saved:"Сохранено на этом устройстве",saveError:"Не удалось сохранить. Проверьте настройки хранилища браузера.",
    confirmDelete:"Удалить этот проект из браузера?",untitledProject:"Проект без названия",
    step:"КОНСТРУКТОР БРИФА / 01",formTitle:"Детали проекта",
    projectLabel:"Название проекта",projectPlaceholder:"Например, летняя кампания",
    clientLabel:"Клиент / бренд",clientPlaceholder:"Для кого создаём проект?",
    taskLabel:"Что нужно разработать?",taskPlaceholder:"Опишите задачу своими словами...",
    audienceLabel:"Целевая аудитория",audiencePlaceholder:"Для кого этот дизайн?",
    goalLabel:"Главная цель",goalPlaceholder:"Какого результата нужно достичь?",
    deliverablesLabel:"Что нужно подготовить",deliverablesPlaceholder:"Логотип, упаковка, посты для соцсетей...",
    styleLabel:"Стиль / референсы",stylePlaceholder:"Минимализм, яркий стиль, журнальная эстетика...",
    deadlineLabel:"Срок сдачи",constraintsLabel:"Ограничения и обязательные требования",
    constraintsPlaceholder:"Бюджет, форматы, правила бренда, чего избегать...",
    generate:"Собрать бриф",formFootnote:"Перед копированием результат можно отредактировать.",
    previewEyebrow:"РЕЗУЛЬТАТ",previewTitle:"Ваш дизайн-бриф",draftTag:"ЧЕРНОВИК",
    emptyTitle:"Здесь появится ваш бриф.",emptyText:"Добавьте информацию о проекте и соберите первый структурированный бриф.",
    copy:"Скопировать в Markdown",privacy:"Без сервера и API-ключа. Данные остаются на вашем устройстве.",
    footer:"Открытый проект для удобного творческого сотрудничества.",
    sections:{task:"О ПРОЕКТЕ",audience:"ЦЕЛЕВАЯ АУДИТОРИЯ",goal:"ЦЕЛЬ ПРОЕКТА",deliverables:"РЕЗУЛЬТАТЫ РАБОТЫ",style:"ВИЗУАЛЬНОЕ НАПРАВЛЕНИЕ",deadline:"СРОКИ",constraints:"ОГРАНИЧЕНИЯ И ПРИМЕЧАНИЯ"},
    notSpecified:"Не указано",copied:"Скопировано!",copyError:"Не удалось скопировать. Выделите и скопируйте текст вручную."
  }
};

const STORAGE_KEY = "sundiz-briefmate-projects-v1";
let language = localStorage.getItem("sundiz-briefmate-language") || "en";
let projects = loadProjects();
let activeProjectId = projects[0]?.id || null;
let currentMarkdown = "";
let hasGeneratedBrief = false;

const form = document.querySelector("#brief-form");
const output = document.querySelector("#brief-output");
const copyButton = document.querySelector("#copy-button");
const copyStatus = document.querySelector("#copy-status");
const languageSelect = document.querySelector("#language");
const projectList = document.querySelector("#project-list");
const newProjectButton = document.querySelector("#new-project");
const deleteProjectButton = document.querySelector("#delete-project");
const saveStatus = document.querySelector("#save-status");

function t(key) {
  return key.split(".").reduce((value, part) => value && value[part], translations[language]);
}
function uid() {
  return window.crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
}
function blankProject() {
  return { id: uid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), data: {
    project:"",client:"",task:"",audience:"",goal:"",deliverables:"",style:"",deadline:"",constraints:""
  }};
}
function loadProjects() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(p => p && p.id && p.data) : [];
  } catch { return []; }
}
function persistProjects() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    saveStatus.textContent = t("saved");
    saveStatus.classList.remove("save-error");
    return true;
  } catch {
    saveStatus.textContent = t("saveError");
    saveStatus.classList.add("save-error");
    return false;
  }
}
function activeProject() {
  return projects.find(p => p.id === activeProjectId);
}
function readForm() {
  return Object.fromEntries(new FormData(form).entries());
}
function writeForm(data = {}) {
  for (const element of form.elements) {
    if (element.name && Object.prototype.hasOwnProperty.call(data, element.name)) {
      element.value = data[element.name] || "";
    }
  }
}
function refreshProjectList() {
  projectList.replaceChildren();
  projects.forEach(project => {
    const option = document.createElement("option");
    option.value = project.id;
    option.textContent = project.data.project?.trim() || t("untitledProject");
    projectList.append(option);
  });
  projectList.value = activeProjectId || "";
  deleteProjectButton.disabled = projects.length === 0;
}
function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}
function buildMarkdown(data) {
  const title = data.project?.trim() || t("untitledProject");
  const rows = [["task",data.task],["audience",data.audience],["goal",data.goal],
    ["deliverables",data.deliverables],["style",data.style],["deadline",data.deadline],["constraints",data.constraints]];
  return ["# " + title,
    data.client ? "**" + (language === "ru" ? "Клиент / бренд" : "Client / brand") + ":** " + data.client : "",
    ...rows.map(([key,value]) => "## " + t("sections." + key) + "\n" + (String(value || "").trim() || t("notSpecified")))
  ].filter(Boolean).join("\n\n");
}
function renderBrief(data) {
  const title = data.project?.trim() || t("untitledProject");
  const sections = [["task",data.task],["audience",data.audience],["goal",data.goal],
    ["deliverables",data.deliverables],["style",data.style],["deadline",data.deadline],["constraints",data.constraints]];
  output.innerHTML = `<h3 class="brief-title">${escapeHtml(title)}</h3>
    <p class="brief-meta">${escapeHtml(data.client || t("notSpecified"))}</p>
    ${sections.map(([key,value]) => `<section class="brief-section"><h3>${escapeHtml(t("sections."+key))}</h3>
      <p>${escapeHtml(String(value || "").trim() || t("notSpecified"))}</p></section>`).join("")}`;
  currentMarkdown = buildMarkdown(data);
  copyButton.disabled = false;
  copyStatus.textContent = "";
  hasGeneratedBrief = true;
}
function showEmptyPreview() {
  output.innerHTML = `<div class="empty-state"><div class="empty-symbol">✳</div>
    <h3>${escapeHtml(t("emptyTitle"))}</h3><p>${escapeHtml(t("emptyText"))}</p></div>`;
  currentMarkdown = "";
  copyButton.disabled = true;
  copyStatus.textContent = "";
  hasGeneratedBrief = false;
}
function saveActiveProject() {
  const project = activeProject();
  if (!project) return;
  project.data = readForm();
  project.updatedAt = new Date().toISOString();
  const previous = projectList.value;
  refreshProjectList();
  projectList.value = previous || project.id;
  persistProjects();
}
function loadActiveProject() {
  const project = activeProject();
  writeForm(project?.data || {});
  if (project?.data && Object.values(project.data).some(v => String(v || "").trim())) {
    renderBrief(project.data);
  } else showEmptyPreview();
  refreshProjectList();
}
function applyLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach(element => {
    const value = t(element.dataset.i18n);
    if (value) element.textContent = value;
  });
  document.querySelectorAll("[data-i18n-html]").forEach(element => {
    const value = t(element.dataset.i18nHtml);
    if (value) element.innerHTML = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
    const value = t(element.dataset.i18nPlaceholder);
    if (value) element.placeholder = value;
  });
  refreshProjectList();
  if (hasGeneratedBrief) renderBrief(readForm());
  languageSelect.value = language;
}
form.addEventListener("input", () => {
  saveActiveProject();
  if (hasGeneratedBrief) renderBrief(readForm());
});
form.addEventListener("submit", event => {
  event.preventDefault();
  saveActiveProject();
  renderBrief(readForm());
});
projectList.addEventListener("change", () => {
  saveActiveProject();
  activeProjectId = projectList.value;
  loadActiveProject();
});
newProjectButton.addEventListener("click", () => {
  saveActiveProject();
  const project = blankProject();
  projects.unshift(project);
  activeProjectId = project.id;
  persistProjects();
  loadActiveProject();
  document.querySelector("#project").focus();
});
deleteProjectButton.addEventListener("click", () => {
  if (!activeProjectId || !window.confirm(t("confirmDelete"))) return;
  projects = projects.filter(project => project.id !== activeProjectId);
  if (!projects.length) projects.push(blankProject());
  activeProjectId = projects[0].id;
  persistProjects();
  loadActiveProject();
});
copyButton.addEventListener("click", async () => {
  if (!currentMarkdown) return;
  try {
    await navigator.clipboard.writeText(currentMarkdown);
    copyStatus.textContent = t("copied");
  } catch { copyStatus.textContent = t("copyError"); }
});
languageSelect.addEventListener("change", event => {
  language = event.target.value;
  localStorage.setItem("sundiz-briefmate-language", language);
  applyLanguage();
});

if (!projects.length) projects.push(blankProject());
if (!activeProjectId) activeProjectId = projects[0].id;
refreshProjectList();
loadActiveProject();
languageSelect.value = language;
applyLanguage();
