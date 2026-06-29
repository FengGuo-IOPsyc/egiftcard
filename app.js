const themes = {
  newyear: {
    title: "新年快乐",
    subtitle: "好运连连",
    recipient: "亲爱的你",
    sender: "心意工坊",
    message: "愿新的一年带来明亮的开始、踏实的收获和满心欢喜。每一天都值得期待。"
  },
  mother: {
    title: "母亲节快乐",
    subtitle: "温柔常在",
    recipient: "亲爱的妈妈",
    sender: "爱你的孩子",
    message: "谢谢你把平凡日子过成温暖的家。愿今天的花、风和笑容，都慢慢落到你心里。"
  },
  father: {
    title: "父亲节快乐",
    subtitle: "稳稳的爱",
    recipient: "亲爱的爸爸",
    sender: "爱你的孩子",
    message: "你的陪伴像一盏安静的灯，照着我往前走。愿你一直健康、自在、心情舒展。"
  }
};

const body = document.body;
const card = document.querySelector("#card");
const tabs = Array.from(document.querySelectorAll(".theme-tab"));
const recipientInput = document.querySelector("#recipientInput");
const senderInput = document.querySelector("#senderInput");
const messageInput = document.querySelector("#messageInput");
const insideRecipient = document.querySelector("#insideRecipient");
const insideSender = document.querySelector("#insideSender");
const insideMessage = document.querySelector("#insideMessage");
const frontTitle = document.querySelector("#frontTitle");
const frontSubtitle = document.querySelector("#frontSubtitle");
const charCount = document.querySelector("#charCount");
const resetCopy = document.querySelector("#resetCopy");
const openToggle = document.querySelector("#openToggle");
const shareLinkButton = document.querySelector("#shareLinkButton");
const shareLinkInput = document.querySelector("#shareLinkInput");
const shareStatus = document.querySelector("#shareStatus");

let activeTheme = "newyear";
let isOpen = false;

function setOpen(nextOpen) {
  isOpen = nextOpen;
  card.classList.toggle("is-open", isOpen);
  card.setAttribute("aria-pressed", String(isOpen));
  card.setAttribute("aria-label", isOpen ? "合上贺卡" : "打开贺卡");
  openToggle.textContent = isOpen ? "合上" : "打开";
}

function getThemeName(themeName) {
  return themes[themeName] ? themeName : "newyear";
}

function updateCopy() {
  const recipient = recipientInput.value.trim() || "亲爱的你";
  const sender = senderInput.value.trim() || themes[activeTheme].sender;
  const message = messageInput.value.trim() || themes[activeTheme].message;
  insideRecipient.textContent = recipient;
  insideSender.textContent = sender;
  insideMessage.textContent = message;
  charCount.textContent = `${messageInput.value.length}/120`;
}

function applyTheme(themeName, shouldResetCopy = true) {
  activeTheme = themeName;
  const theme = themes[themeName];

  body.classList.remove("theme-newyear", "theme-mother", "theme-father");
  body.classList.add(`theme-${themeName}`);
  frontTitle.textContent = theme.title;
  frontSubtitle.textContent = theme.subtitle;

  tabs.forEach((tab) => {
    const selected = tab.dataset.theme === themeName;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });

  if (shouldResetCopy) {
    recipientInput.value = theme.recipient;
    senderInput.value = theme.sender;
    messageInput.value = theme.message;
  }

  updateCopy();
}

function readSharedData() {
  const params = new URLSearchParams(window.location.search);
  const hasSharedData =
    params.has("share") || params.has("theme") || params.has("to") || params.has("from") || params.has("msg");

  if (!hasSharedData) {
    return null;
  }

  const themeName = getThemeName(params.get("theme"));

  return {
    theme: themeName,
    recipient: (params.get("to") || themes[themeName].recipient).slice(0, recipientInput.maxLength),
    sender: (params.get("from") || themes[themeName].sender).slice(0, senderInput.maxLength),
    message: (params.get("msg") || themes[themeName].message).slice(0, messageInput.maxLength),
    open: params.get("open") === "1"
  };
}

function applySharedData(sharedData) {
  body.classList.add("shared-mode");
  applyTheme(sharedData.theme, false);
  recipientInput.value = sharedData.recipient;
  senderInput.value = sharedData.sender;
  messageInput.value = sharedData.message;
  updateCopy();
  setOpen(sharedData.open);
}

function buildShareLink() {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("share", "1");
  url.searchParams.set("theme", activeTheme);
  url.searchParams.set("to", recipientInput.value.trim() || themes[activeTheme].recipient);
  url.searchParams.set("from", senderInput.value.trim() || themes[activeTheme].sender);
  url.searchParams.set("msg", messageInput.value.trim() || themes[activeTheme].message);
  url.searchParams.set("open", isOpen ? "1" : "0");
  return url.toString();
}

async function copyShareLink() {
  const link = buildShareLink();
  shareLinkInput.value = link;
  shareLinkInput.focus();
  shareLinkInput.select();

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(link);
      shareStatus.textContent = "链接已复制，可以发给对方。";
      return;
    }

    const copied = document.execCommand("copy");
    shareStatus.textContent = copied ? "链接已复制，可以发给对方。" : "链接已生成，请手动复制。";
  } catch (error) {
    shareStatus.textContent = "链接已生成，请手动复制。";
  }
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    applyTheme(tab.dataset.theme);
    setOpen(false);
  });
});

recipientInput.addEventListener("input", updateCopy);
senderInput.addEventListener("input", updateCopy);
messageInput.addEventListener("input", updateCopy);

resetCopy.addEventListener("click", () => {
  applyTheme(activeTheme);
});

card.addEventListener("click", () => {
  setOpen(!isOpen);
});

openToggle.addEventListener("click", () => {
  setOpen(!isOpen);
});

shareLinkButton.addEventListener("click", copyShareLink);

const sharedData = readSharedData();

if (sharedData) {
  applySharedData(sharedData);
} else {
  applyTheme(activeTheme);
}
