const excludedFieldNames = new Set([
  "_id",
  "id",
  "doctorid",
  "key",
  "pagekey",
  "image",
  "imageurl",
  "src",
  "url",
  "href",
  "link",
  "linkurl",
  "linkhref",
  "icon",
  "classname",
  "depth",
  "delay",
  "sortorder",
  "ispublished",
  "active",
  "available",
  "availableslots",
  "createdat",
  "updatedat",
  "__v",
]);

const labelFor = (key) =>
  String(key)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());

const isExcluded = (key) => {
  const normalizedKey = String(key).toLowerCase();
  return (
    excludedFieldNames.has(normalizedKey) ||
    normalizedKey.endsWith("link") ||
    normalizedKey.endsWith("url") ||
    normalizedKey.endsWith("href") ||
    (normalizedKey.endsWith("image") && !normalizedKey.endsWith("imagealt"))
  );
};

export default function AdminContentFields({
  title = "Additional Public Content",
  value,
  onChange,
  excludedPaths = [],
}) {
  const excludedPathSet = new Set(excludedPaths);
  const pathIsExcluded = (path) => {
    const normalizedPath = path.map((segment) =>
      typeof segment === "number" ? "*" : segment,
    ).join(".");
    return excludedPathSet.has(normalizedPath);
  };

  const setValueAtPath = (path, nextValue) => {
    onChange((previous) => {
      const next = Array.isArray(previous) ? [...previous] : { ...previous };
      let currentNext = next;
      let currentPrevious = previous;

      path.forEach((segment, index) => {
        if (index === path.length - 1) {
          currentNext[segment] = nextValue;
          return;
        }

        const previousChild = currentPrevious?.[segment];
        const nextChild = Array.isArray(previousChild)
          ? [...previousChild]
          : { ...(previousChild || {}) };
        currentNext[segment] = nextChild;
        currentNext = nextChild;
        currentPrevious = previousChild;
      });

      return next;
    });
  };

  const renderValue = (fieldValue, path, key) => {
    const pathString = path.join(".");
    if (pathIsExcluded(path)) return null;

    if (Array.isArray(fieldValue)) {
      if (fieldValue.every((item) => typeof item === "string")) {
        return (
          <div className="panel-form-field full" key={pathString}>
            <label>{labelFor(key)} (one item per line)</label>
            <textarea
              className="panel-textarea"
              rows={Math.max(3, Math.min(8, fieldValue.length + 1))}
              value={fieldValue.join("\n")}
              onChange={(event) =>
                setValueAtPath(path, event.target.value.split("\n"))
              }
            />
          </div>
        );
      }

      return (
        <fieldset className="panel-form-field full" key={pathString}>
          <legend>{labelFor(key)}</legend>
          {fieldValue.map((item, index) => (
            <div className="panel-card" key={`${pathString}.${index}`}>
              <strong>{labelFor(key)} {index + 1}</strong>
              <div className="panel-form-grid">
                {item && typeof item === "object"
                  ? Object.entries(item).map(([childKey, childValue]) =>
                      isExcluded(childKey)
                        ? null
                        : renderValue(childValue, [...path, index, childKey], childKey),
                    )
                  : renderValue(item, [...path, index], `${key} ${index + 1}`)}
              </div>
            </div>
          ))}
        </fieldset>
      );
    }

    if (fieldValue && typeof fieldValue === "object") {
      return (
        <fieldset className="panel-form-field full" key={pathString}>
          <legend>{labelFor(key)}</legend>
          <div className="panel-form-grid">
            {Object.entries(fieldValue).map(([childKey, childValue]) =>
              isExcluded(childKey)
                ? null
                : renderValue(childValue, [...path, childKey], childKey),
            )}
          </div>
        </fieldset>
      );
    }

    if (typeof fieldValue === "string") {
      const multiline =
        fieldValue.length > 120 ||
        /description|content|answer|quote|bio|excerpt|story|note/i.test(key);
      const Field = multiline ? "textarea" : "input";
      return (
        <div className={`panel-form-field${multiline ? " full" : ""}`} key={pathString}>
          <label>{labelFor(key)}</label>
          <Field
            className={multiline ? "panel-textarea" : "panel-input"}
            {...(multiline ? { rows: 3 } : { type: "text" })}
            value={fieldValue}
            onChange={(event) => setValueAtPath(path, event.target.value)}
          />
        </div>
      );
    }

    if (typeof fieldValue === "number") {
      return (
        <div className="panel-form-field" key={pathString}>
          <label>{labelFor(key)}</label>
          <input
            className="panel-input"
            type="number"
            value={fieldValue}
            onChange={(event) =>
              setValueAtPath(path, event.target.value === "" ? 0 : Number(event.target.value))
            }
          />
        </div>
      );
    }

    if (typeof fieldValue === "boolean") {
      return (
        <div className="panel-form-field" key={pathString}>
          <label>
            <input
              type="checkbox"
              checked={fieldValue}
              onChange={(event) => setValueAtPath(path, event.target.checked)}
            />{" "}
            {labelFor(key)}
          </label>
        </div>
      );
    }

    return null;
  };

  if (!value || typeof value !== "object") return null;

  return (
    <div className="panel-card">
      <h2 className="panel-card-title">{title}</h2>
      <div className="panel-form-grid">
        {Object.entries(value).map(([key, fieldValue]) =>
          isExcluded(key) ? null : renderValue(fieldValue, [key], key),
        )}
      </div>
    </div>
  );
}
