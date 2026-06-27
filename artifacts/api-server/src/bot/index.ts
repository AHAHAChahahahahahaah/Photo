import { Bot, InlineQueryResultBuilder } from "grammy";
import { addPhoto, getRandomPhoto, getPhotoCount } from "./store.js";
import { logger } from "../lib/logger.js";

const token = process.env["TELEGRAM_BOT_TOKEN"];
if (!token) {
  throw new Error("TELEGRAM_BOT_TOKEN environment variable is required.");
}

const bot = new Bot(token);

bot.on("message:photo", async (ctx) => {
  const photo = ctx.message.photo.at(-1);
  if (!photo) return;

  addPhoto(photo.file_id);
  const count = getPhotoCount();
  await ctx.reply(
    `Photo saved! I now have ${count} photo${count === 1 ? "" : "s"} in my collection.`,
  );
});

bot.on("message:text", async (ctx) => {
  const text = ctx.message.text;
  if (text === "/start") {
    await ctx.reply(
      "Send me photos to add them to my collection.\n\nThen use @" +
        ctx.me.username +
        " in any chat to send a random one via inline mode.",
    );
  } else if (text === "/count") {
    const count = getPhotoCount();
    await ctx.reply(
      `I have ${count} photo${count === 1 ? "" : "s"} in my collection.`,
    );
  }
});

bot.on("inline_query", async (ctx) => {
  const fileId = getRandomPhoto();

  if (!fileId) {
    await ctx.answerInlineQuery([], {
      button: {
        text: "Send me photos first!",
        start_parameter: "add",
      },
      cache_time: 0,
    });
    return;
  }

  const result = InlineQueryResultBuilder.photoCached(
    String(Date.now()),
    fileId,
  );

  await ctx.answerInlineQuery([result], { cache_time: 0 });
});

bot.catch((err) => {
  logger.error({ err: err.error, ctx: err.ctx?.update }, "Bot error");
});

export function startBot(): void {
  bot.start({
    onStart: (info) => {
      logger.info({ username: info.username }, "Bot started in polling mode");
    },
  });
}
