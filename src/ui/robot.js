import { BOT } from "../content/robot-fr.js";
import { PHASES } from "../game/phases.js";
import { createRobot } from "../game/robot.js";
import { el } from "./dom.js";
import "../styles/robot.css";

function buildChat() {
  const close = el("button", { text: BOT.close });
  const title = el("strong", { text: BOT.name });
  const avatar = el("span", { className: "bot-face", attrs: { "aria-hidden": "true" } });
  const header = el("header", {}, [avatar, title, close]);
  const log = el("div", { className: "bot-log", attrs: { role: "log", tabindex: "0" } });
  const actions = el("div", { className: "bot-actions" }, BOT.actions.map(text => el("button", { text })));
  const input = el("input", { attrs: { placeholder: BOT.input, "aria-label": BOT.input, maxlength: 300, autofocus: "" } });
  const form = el("form", {}, [input, el("button", { text: BOT.send })]);
  const dialog = el("dialog", { className: "bot", attrs: { "aria-label": BOT.name } }, [header, log, actions, form]);
  return { dialog, log, input, actions, form, close };
}

function bindChat(chat, answer) {
  const { dialog, log, input, form, actions, close } = chat;
  function post(text, player = false) {
    log.append(el("p", { className: player ? "bot-question" : "bot-answer", text }));
    if (log.childElementCount > 60) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
  }
  function ask(question) {
    if (!question) return;
    post(question, true);
    post(answer(question));
    input.focus();
  }
  form.onsubmit = event => {
    event.preventDefault();
    ask(input.value.trim());
    input.value = "";
  };
  actions.onclick = event => {
    if (event.target.tagName === "BUTTON") ask(event.target.textContent);
  };
  close.onclick = () => dialog.close();
  return () => {
    input.value = "";
    log.replaceChildren();
    post(BOT.welcome);
  };
}

export function createRobotPanel(root, state, { getPose, releaseLock, getTarget }) {
  const chat = buildChat();
  const { dialog, log } = chat;
  root.append(dialog);
  let robot = createRobot();
  const reset = bindChat(chat, text => robot.reply(text, state.getState(), getPose(), state.useHint));
  reset();

  function open() {
    const { phase, progress, activePuzzleId } = state.getState();
    if (!progress || dialog.open || ![PHASES.PLAYING, PHASES.PAUSED, PHASES.PUZZLE].includes(phase)) return;
    robot.focus(activePuzzleId ?? getTarget());
    if (phase === PHASES.PLAYING) releaseLock();
    dialog.showModal();
    log.scrollTop = log.scrollHeight;
  }
  function key(event) {
    if (event.code !== "KeyB" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (dialog.open || event.target.matches?.("input, textarea, [contenteditable]")) return;
    event.preventDefault();
    open();
  }
  document.addEventListener("keydown", key);
  const unsubscribe = state.subscribe(({ phase, progress }) => {
    if (!progress || [PHASES.ERROR, PHASES.VICTORY].includes(phase)) dialog.close();
    if (!progress) {
      robot = createRobot();
      reset();
    }
  });
  return {
    open,
    dispose() {
      document.removeEventListener("keydown", key);
      unsubscribe();
      dialog.remove();
    },
  };
}
