/**
 * A last-resort screen for errors nothing else caught. A thrown error inside a Phaser
 * scene used to leave a frozen or black canvas with no way forward; this shows what
 * happened in plain words and a RELOAD button. Plain DOM so it works even when the
 * game itself is what failed. Text is set with textContent, never parsed as HTML.
 */
export const ERROR_SCREEN_ID = "airpower-error";

/** Browser noise that is not a game failure. */
const BENIGN = [/ResizeObserver loop/i, /^Script error\.?$/i];

export function isBenignError(message: string): boolean {
  return BENIGN.some((pattern) => pattern.test(message.trim()));
}

function describe(reason: unknown): string {
  if (reason instanceof Error) return reason.message || reason.name;
  if (typeof reason === "string") return reason;
  return "Unknown error";
}

export function showErrorScreen(doc: Document, reason: unknown, reload: () => void = () => location.reload()): HTMLElement | null {
  const message = describe(reason);
  if (isBenignError(message)) return null;
  const existing = doc.getElementById(ERROR_SCREEN_ID);
  if (existing) return existing;
  const screen = doc.createElement("div");
  screen.id = ERROR_SCREEN_ID;
  screen.className = "error-screen";
  screen.setAttribute("role", "alertdialog");
  screen.setAttribute("aria-labelledby", `${ERROR_SCREEN_ID}-title`);
  const title = doc.createElement("h1");
  title.id = `${ERROR_SCREEN_ID}-title`;
  title.textContent = "SOMETHING WENT WRONG";
  const body = doc.createElement("p");
  body.textContent = "The game hit a problem it could not recover from. Your high scores are still saved in this browser.";
  const detail = doc.createElement("p");
  detail.className = "error-detail";
  detail.textContent = message.slice(0, 200);
  const button = doc.createElement("button");
  button.type = "button";
  button.textContent = "RELOAD";
  button.addEventListener("click", () => reload());
  screen.append(title, body, detail, button);
  doc.body.appendChild(screen);
  button.focus();
  return screen;
}

/** Shows the screen for uncaught errors and unhandled promise rejections. */
export function installErrorScreen(win: Window): void {
  win.addEventListener("error", (event) => {
    showErrorScreen(win.document, event.error ?? event.message);
  });
  win.addEventListener("unhandledrejection", (event) => {
    showErrorScreen(win.document, event.reason);
  });
}
