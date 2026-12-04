export interface CopyTextToClipboardResult {
  ok: boolean;
  method: "clipboard-api" | "exec-command" | "none";
}

const copyWithExecCommand = (text: string): boolean => {
  if (typeof document === "undefined") {
    return false;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();

  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }

  document.body.removeChild(textarea);
  return ok;
};

export const copyTextToClipboard = async (
  text: string,
): Promise<CopyTextToClipboardResult> => {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true, method: "clipboard-api" };
    } catch {
      // Fall through to execCommand.
    }
  }

  const fallbackOk = copyWithExecCommand(text);
  if (fallbackOk) {
    return { ok: true, method: "exec-command" };
  }

  return { ok: false, method: "none" };
};