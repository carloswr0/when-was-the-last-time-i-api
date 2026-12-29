import { ApiException } from "../errors/api.exception.ts";

/** Id of a document returned by a repository, where `applyApiSerialization` renames `_id` to `id`. */
export function documentId(document: object): string {
  const { id } = document as { id?: unknown };
  if (id == null) {
    throw new ApiException(500, "Document has no id");
  }
  return String(id);
}
