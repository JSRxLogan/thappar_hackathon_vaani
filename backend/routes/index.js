import express from "express";
import sttRouter from "./stt.js";
import chatRouter from "./chat.js";
// import ttsRouter from "./tts.js";
import saveRouter from "./save.js";
import deleteRouter from "./delete.js";

const router = express.Router();

router.use("/stt", sttRouter);
router.use("/chat", chatRouter);
// router.use("/tts", ttsRouter);
router.use("/save", saveRouter);
router.use("/delete", deleteRouter);

export default router;