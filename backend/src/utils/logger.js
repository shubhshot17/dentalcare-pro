/**
 * Small structured logger used by request logging, the error handler, and
 * startup/shutdown messages.
 *
 * Production writes one JSON object per line (easy to ship to a log
 * aggregator); development writes a compact, human-readable line. Tests run
 * with `LOG_LEVEL=silent` so the test output stays clean.
 */

const LEVELS = Object.freeze({
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
});

function isLevel(level) {
  return Object.prototype.hasOwnProperty.call(LEVELS, level);
}

/**
 * @param {{ level?: string, json?: boolean, stream?: { write: (line: string) => void }, now?: () => Date }} [options]
 */
export function createLogger(options = {}) {
  const level = isLevel(options.level) ? options.level : "info";
  const json = options.json ?? false;
  const stream = options.stream ?? process.stdout;
  const now = options.now ?? (() => new Date());

  function write(levelName, message, fields) {
    if (LEVELS[levelName] < LEVELS[level]) {
      return;
    }

    const timestamp = now().toISOString();
    const entry = { timestamp, level: levelName, message, ...(fields ?? {}) };

    if (json) {
      stream.write(`${JSON.stringify(entry)}\n`);
      return;
    }

    const extras = Object.entries(fields ?? {})
      .map(
        ([key, value]) =>
          `${key}=${typeof value === "string" ? value : JSON.stringify(value)}`,
      )
      .join(" ");

    stream.write(
      `${timestamp} ${levelName.toUpperCase().padEnd(5)} ${message}${extras ? ` ${extras}` : ""}\n`,
    );
  }

  return {
    level,
    debug: (message, fields) => write("debug", message, fields),
    info: (message, fields) => write("info", message, fields),
    warn: (message, fields) => write("warn", message, fields),
    error: (message, fields) => write("error", message, fields),
  };
}

/** Replace a logger's level at runtime (used by tests). */
export function withLevel(logger, level) {
  return { ...logger, level };
}

let active = createLogger({ level: "info" });

/**
 * Configure the process-wide logger. Called once at startup with the
 * validated config; modules that log import `logger` and use it directly.
 * Returns the previous logger so tests can restore it.
 */
export function configureLogger(options) {
  const previous = active;
  active = createLogger({
    level: options.level,
    json: options.json ?? (options.level !== "silent" && options.json !== false),
    stream: options.stream,
  });
  return previous;
}

/**
 * Stable facade: every property delegates to the currently configured logger,
 * so callers can `import { logger }` at module load and still respect
 * `configureLogger()`.
 */
export const logger = {
  get level() {
    return active.level;
  },
  debug: (...args) => active.debug(...args),
  info: (...args) => active.info(...args),
  warn: (...args) => active.warn(...args),
  error: (...args) => active.error(...args),
};

/** Short alias for modules that log frequently. */
export const log = logger;

export default logger;
