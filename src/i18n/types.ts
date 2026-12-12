import type { PanelMessageKey } from "./panel.js";

export type MessageKey =
  // Labels
  | "label.context"
  | "label.usage"
  | "label.weekly"
  | "label.approxRam"
  | "label.promptCache"
  | "label.cacheHitRate"
  | "label.rules"
  | "label.hooks"
  | "label.cost"
  | "label.today"
  | "label.week"
  | "label.tokens"
  | "label.lastTurn"
  | "label.sessionStarted"
  | "label.lastReply"
  | "label.advisor"
  | "label.compactions"
  // Status
  | "status.limitReached"
  | "status.allTodosComplete"
  | "status.expired"
  // Format
  | "format.resets"
  | "format.resetsIn"
  | "format.absoluteTime"
  | "format.untilTime"
  | "format.in"
  | "format.cache"
  | "format.out"
  | "format.tok"
  | "format.tokPerSec"
  | "format.justNow"
  | "format.relativeTime"
  | "format.elapsed"
  // Init
  | "init.initializing"
  | "init.macosNote"
  | PanelMessageKey;

export type Messages = Record<MessageKey, string>;

export type Language = "en" | "es" | "zh" | "zh-Hans" | "zh-Hant" | "zh-TW" | "pt-BR";
