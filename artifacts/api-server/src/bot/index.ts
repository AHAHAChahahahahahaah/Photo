import { Bot, InlineQueryResultBuilder } from "grammy";
import { addPhoto, getRandomPhoto, getPhotoCount } from "./store.js";
import { logger } from "../lib/logger.js";

const token = process.env["TELEGRAM_BOT_TOKEN"];
if (!token) {
  throw new Error("TELEGRAM_BOT_TOKEN environment variable is required.");
}

const bot = new Bot(token);

bot.command("start", async (ctx) => {
  await ctx.reply(
    "Send a photo with the caption /add to save it to my collection.\n\nThen use @" +
      ctx.me.username +
      " in any chat to send a random photo via inline mode.",
  );
});

bot.command("count", async (ctx) => {
  const count = getPhotoCount();
  await ctx.reply(
    `I have ${count} photo${count === 1 ? "" : "s"} in my collection.`,
  );
});

bot.on("message:photo", async (ctx) => {
  const caption = ctx.message.caption?.trim() ?? "";
  if (caption !== "/add") {
    await ctx.reply(
      "To save a photo, send it with the caption /add",
    );
    return;
  }

  const photo = ctx.message.photo.at(-1);
  if (!photo) return;

  addPhoto(photo.file_id);
  const count = getPhotoCount();
  await ctx.reply(
    `Photo saved! I now have ${count} photo${count === 1 ? "" : "s"} in my collection.`,
  );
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
    { caption: "You came across this:" },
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
