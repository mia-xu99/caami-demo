const DEFAULT_COZE_API_URL = "https://api.coze.cn/open_api/v2/chat";

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";

    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 64) {
        reject(new Error("请求内容太长了"));
        req.destroy();
      }
    });

    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("请求格式不是有效的 JSON"));
      }
    });

    req.on("error", reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function pickAssistantText(data) {
  if (typeof data?.answer === "string" && data.answer.trim()) {
    return data.answer.trim();
  }

  if (Array.isArray(data?.messages)) {
    const answer = data.messages.find((message) => {
      return message?.role === "assistant" && (!message.type || message.type === "answer");
    });

    if (typeof answer?.content === "string" && answer.content.trim()) {
      return answer.content.trim();
    }
  }

  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message.trim();
  }

  return "小财咪刚刚没接住这句话，你可以换个更完整的说法试试。";
}

async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "只支持 POST 请求" });
    return;
  }

  const token = process.env.COZE_API_TOKEN;
  const botId = process.env.COZE_BOT_ID;
  const apiUrl = process.env.COZE_API_URL || DEFAULT_COZE_API_URL;

  if (!token || !botId) {
    sendJson(res, 500, {
      error: "服务端还没有配置 COZE_API_TOKEN 和 COZE_BOT_ID"
    });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const query = String(body.query || "").trim();

    if (!query) {
      sendJson(res, 400, { error: "请输入想和小财咪说的话" });
      return;
    }

    const user = String(body.user || "demo_user").slice(0, 64);
    const conversationId = String(body.conversation_id || "");

    const cozeResponse = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        bot_id: botId,
        query,
        conversation_id: conversationId,
        user
      })
    });

    const text = await cozeResponse.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    if (!cozeResponse.ok) {
      sendJson(res, cozeResponse.status, {
        error: data?.msg || data?.message || "Coze API 请求失败",
        detail: data
      });
      return;
    }

    sendJson(res, 200, {
      reply: pickAssistantText(data),
      conversation_id: data?.conversation_id || data?.data?.conversation_id || conversationId,
      raw: data
    });
  } catch (error) {
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : "服务端出了点小问题"
    });
  }
}

module.exports = handler;
