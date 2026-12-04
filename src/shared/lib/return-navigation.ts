export function safeReturnTo(
  value: FormDataEntryValue | string | undefined,
  fallback: string,
) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u0020\u007f]/.test(value)
  )
    return fallback;
  try {
    const base = new URL("https://planner.invalid");
    const target = new URL(value, base);
    return target.origin === base.origin ? value : fallback;
  } catch {
    return fallback;
  }
}
