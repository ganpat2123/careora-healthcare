const isPlainObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  !(value instanceof Date);

export const mergeContent = (currentValue, incomingValue) => {
  if (!isPlainObject(currentValue) || !isPlainObject(incomingValue)) {
    return incomingValue;
  }

  const merged = { ...currentValue };
  for (const [key, value] of Object.entries(incomingValue)) {
    merged[key] = isPlainObject(value)
      ? mergeContent(isPlainObject(currentValue[key]) ? currentValue[key] : {}, value)
      : value;
  }
  return merged;
};
