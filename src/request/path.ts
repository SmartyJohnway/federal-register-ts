/** Internal path construction. Never interpret an opaque caller identifier as a route. */
import { RequestValidationError } from "./validation";

export function encodePathIdentifier(value: string, field: string, batch = false): string {
  // encodeURIComponent leaves '.' and '..' untouched; WHATWG URLs remove them.
  if (value === "." || value === ".." || (batch && value.includes(","))) {
    throw new RequestValidationError(
      `${field} must not be a dot segment${batch ? " or contain a batch delimiter" : ""}.`, field
    );
  }
  try {
    return encodeURIComponent(value);
  } catch (error) {
    if (!(error instanceof URIError)) throw error;
    throw new RequestValidationError(`${field} must be a valid Unicode string.`, field);
  }
}

export function encodePathList(values: readonly string[], field: string): string {
  return values.map(value => encodePathIdentifier(value, field, true)).join(",");
}

/** Defense in depth for SDK-built operation paths, not caller-supplied opaque navigation. */
export function assertCanonicalOperationPath(baseUrl: string, path: string): void {
  const base = new URL(baseUrl);
  const joined = new URL(baseUrl + path);
  const expected = base.pathname.replace(/\/+$/, "") + path;
  if (path.startsWith("//") || /[?#\\\u0000-\u0020]/.test(path) ||
      joined.origin !== base.origin || joined.pathname !== expected ||
      joined.search !== "" || joined.hash !== "") {
    throw new RequestValidationError("Operation path must remain within the configured API path.", "path");
  }
}
