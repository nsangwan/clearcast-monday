const MAX_REGEX_PATTERN_LENGTH = 120;
const MAX_REGEX_INPUT_LENGTH = 512;

export interface RegexSafetyCheck {
  safe: boolean;
  reason?: string;
}

/**
 * Validates that a REGEX_EXTRACT pattern is bounded and free of ReDoS hazards
 * (no backreferences, no nested quantifiers like `(a+)+` or `(.*)+`, bounded length).
 */
export function validateSafeRegexPattern(pattern: string): RegexSafetyCheck {
  if (typeof pattern !== "string" || pattern.length === 0) {
    return { safe: false, reason: "Regex pattern must be a non-empty string." };
  }

  if (pattern.length > MAX_REGEX_PATTERN_LENGTH) {
    return {
      safe: false,
      reason: `Regex pattern exceeds ${MAX_REGEX_PATTERN_LENGTH} character safety bound.`
    };
  }

  // Reject backreferences (\1 .. \9) and named backreferences (\k<...>)
  if (/\\[1-9]|\\k</.test(pattern)) {
    return {
      safe: false,
      reason: "Backreferences are disallowed in deterministic safe regex extraction."
    };
  }

  // Reject lookbehinds which can exhibit super-linear backtracking on long inputs
  if (/\(\?<=|\(\?<!/.test(pattern)) {
    return {
      safe: false,
      reason: "Lookbehind assertions are disallowed in bounded safe regex patterns."
    };
  }

  // Detect nested quantifiers inside capturing or non-capturing groups, e.g. (a+)+, (.*)*, ([a-z]+){2,}
  // Walk group stack and track whether a group contained an inner quantifier, then check if the group itself is quantified.
  const groupStack: Array<{ hasQuantifier: boolean; hasAlternation: boolean }> = [];
  let escaped = false;
  let inCharClass = false;

  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i]!;
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (inCharClass) {
      if (ch === "]") {
        inCharClass = false;
      }
      continue;
    }
    if (ch === "[") {
      inCharClass = true;
      continue;
    }
    if (ch === "(") {
      groupStack.push({ hasQuantifier: false, hasAlternation: false });
      continue;
    }
    if (ch === "|") {
      const top = groupStack[groupStack.length - 1];
      if (top) {
        top.hasAlternation = true;
      }
      continue;
    }
    if (ch === "+" || ch === "*" || ch === "{") {
      // Check unbounded repetition count like {1,1000}
      if (ch === "{") {
        const closeBrace = pattern.indexOf("}", i);
        if (closeBrace !== -1) {
          const slice = pattern.slice(i + 1, closeBrace);
          const parts = slice.split(",");
          for (const part of parts) {
            const trimmed = part.trim();
            if (trimmed !== "" && Number(trimmed) > 64) {
              return {
                safe: false,
                reason: "Regex quantifier repetition upper bound cannot exceed 64."
              };
            }
          }
        }
      }
      const top = groupStack[groupStack.length - 1];
      if (top) {
        top.hasQuantifier = true;
      }
      continue;
    }
    if (ch === ")") {
      const finished = groupStack.pop();
      const next = pattern[i + 1];
      const groupIsQuantified = next === "+" || next === "*" || next === "?" || next === "{";
      if (finished && groupIsQuantified && (next === "+" || next === "*" || next === "{")) {
        if (finished.hasQuantifier || finished.hasAlternation) {
          return {
            safe: false,
            reason:
              "Nested quantifiers or quantified alternation groups are disallowed to prevent catastrophic backtracking (ReDoS)."
          };
        }
      }
      if (finished?.hasQuantifier && groupStack.length > 0) {
        groupStack[groupStack.length - 1]!.hasQuantifier = true;
      }
    }
  }

  try {
    new RegExp(pattern);
  } catch (err) {
    return {
      safe: false,
      reason: `Invalid regular expression syntax: ${err instanceof Error ? err.message : String(err)}`
    };
  }

  return { safe: true };
}

export function executeSafeRegexExtract(
  input: string,
  pattern: string,
  group: number = 0,
  fallback: string = ""
): string {
  const safety = validateSafeRegexPattern(pattern);
  if (!safety.safe) {
    return fallback;
  }
  const boundedInput =
    input.length > MAX_REGEX_INPUT_LENGTH ? input.slice(0, MAX_REGEX_INPUT_LENGTH) : input;
  const regex = new RegExp(pattern);
  const match = regex.exec(boundedInput);
  if (!match) {
    return fallback;
  }
  const captured = match[group];
  return typeof captured === "string" ? captured : fallback;
}
