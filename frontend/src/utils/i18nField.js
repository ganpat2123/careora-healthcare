/**
 * Returns the Hindi field value (e.g. `titleHi`) when Hindi is selected
 * and a non-empty Hindi value exists; otherwise falls back to the English field.
 */
export function getLocalizedField(record, field, language = "en") {
  if (!record || typeof record !== "object") return "";

  if (language === "hi") {
    const hiKey = `${field}Hi`;
    const hiValue = record[hiKey];
    if (typeof hiValue === "string" && hiValue.trim()) {
      return hiValue;
    }
  }

  const enValue = record[field];
  return typeof enValue === "string" ? enValue : enValue ?? "";
}
