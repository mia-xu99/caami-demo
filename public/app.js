const messagesEl = document.querySelector("#messages");
const form = document.querySelector("#chatForm");
const input = document.querySelector("#queryInput");
const sendButton = document.querySelector(".send-button");
const promptButtons = document.querySelectorAll("[data-prompt]");

const store = window.localStorage;
const userKey = "caami_demo_user";
const conversationKey = "caami_demo_conversation";

function getOrCreateUser() {
  const existing = store.getItem(userKey);
  if (existing) return existing;

  const id = `demo_${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;
  store.setItem(userKey, id);
  return id;
}

let user = getOrCreateUser();
let conversationId = store.getItem(conversationKey) || "";

function addMessage(role, content, options = {}) {
  const message = document.createElement("article");
  message.className = `message ${role}${options.error ? " error" : ""}`;

  const label = document.createElement("small");
  label.textContent = role === "user" ? "你" : "小财咪";

  const bubble = document.createElement("div");
  bubble.className = `bubble${options.typing ? " typing" : ""}`;
  bubble.textContent = content;

  message.append(label, bubble);
  messagesEl.append(message);
  messagesEl.scrollTop = messagesEl.scrollHeight;

  return message;
}

function autosize() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
}

async function sendQuery(query) {
  addMessage("user", query);
  const typing = addMessage("assistant", "", { typing: true });

  sendButton.disabled = true;
  input.disabled = true;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        query,
        user,
        conversation_id: conversationId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "请求失败了");
    }

    if (data.conversation_id) {
      conversationId = data.conversation_id;
      store.setItem(conversationKey, conversationId);
    }

    typing.remove();
    addMessage("assistant", data.reply);
  } catch (error) {
    typing.remove();
    addMessage(
      "assistant",
      error instanceof Error ? error.message : "小财咪暂时连不上服务",
      { error: true }
    );
  } finally {
    sendButton.disabled = false;
    input.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = input.value.trim();

  if (!query) return;

  input.value = "";
  autosize();
  sendQuery(query);
});

input.addEventListener("input", autosize);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

promptButtons.forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;
    autosize();
    input.focus();
  });
});

addMessage(
  "assistant",
  "嗨，我是小财咪。你可以直接告诉我想攒下的第一笔钱，比如旅行、演唱会、换手机，或者把这周消费丢给我复盘。"
);
