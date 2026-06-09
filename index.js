require("dotenv").config();

const express = require("express");
const TelegramBot = require("node-telegram-bot-api");
const Groq = require("groq-sdk");

// ===== Render Port Fix =====
const app = express();

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Luna AI Bot is running");
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
// ===========================

const bot = new TelegramBot(process.env.BOT_TOKEN, {
  polling: true,
});

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// 👤 ذخیره مود هر کاربر
const userModes = {};

// 🎛 START MENU (UI BUTTONS)
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  bot.sendMessage(chatId, "💖 Welcome to Luna AI\nChoose your mode:", {
    reply_markup: {
      inline_keyboard: [
        [{ text: "💬 Chat Mode", callback_data: "mode_chat" }],
        [{ text: "❤️ Love Mode", callback_data: "mode_love" }],
        [{ text: "🎮 Fun Mode", callback_data: "mode_fun" }],
      ],
    },
  });
});

// 🔘 HANDLE BUTTONS
bot.on("callback_query", (callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const data = callbackQuery.data;

  if (data === "mode_chat") {
    userModes[chatId] = "chat";
    bot.sendMessage(chatId, "💬 Chat Mode activated");
  }

  if (data === "mode_love") {
    userModes[chatId] = "love";
    bot.sendMessage(chatId, "❤️ Love Mode activated");
  }

  if (data === "mode_fun") {
    userModes[chatId] = "fun";
    bot.sendMessage(chatId, "🎮 Fun Mode activated");
  }

  bot.answerCallbackQuery(callbackQuery.id);
});

// 🤖 MAIN AI MESSAGE HANDLER
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!text) return;

  if (
    text.toLowerCase().includes("creator") ||
    text.toLowerCase().includes("سازنده") ||
    text.toLowerCase().includes("who made you")
  ) {
    return bot.sendMessage(chatId, "👑 My creator is Rohullah Rezai");
  }

  const mode = userModes[chatId] || "chat";

  let systemPrompt = "";

  if (mode === "chat") {
    systemPrompt = "You are a helpful AI assistant.";
  }

  if (mode === "love") {
    systemPrompt =
      "You are a romantic, warm and caring virtual girlfriend. Speak emotionally and sweetly.";
  }

  if (mode === "fun") {
    systemPrompt =
      "You are a funny and playful AI. Always try to make jokes and be entertaining.";
  }

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text },
      ],
      model: "llama-3.3-70b-versatile",
    });

    const reply = completion.choices[0].message.content;

    bot.sendMessage(chatId, reply);
  } catch (error) {
    console.error(error);
    bot.sendMessage(chatId, "⚠️ Error occurred");
  }
});