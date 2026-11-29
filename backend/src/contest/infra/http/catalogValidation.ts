import { t } from "elysia";

/** Names of catalog entries (levels, coauthor roles): required, bounded; blank-after-trim is refused by the route. */
export const nameSchema = () => t.String({ minLength: 1, maxLength: 100 });

export const nameTakenError = { error: "Name already exists", code: "NAME_TAKEN" };

/** 409 body when an entry is still referenced (no FK in the tenant schema). */
export const inUseError = (count: number) => ({ error: "Still in use: it cannot be deleted", code: "IN_USE", count });
