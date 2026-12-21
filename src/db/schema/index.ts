export * from "./auth";
export * from "./rate-limit";

// Add your app's tables in their own files and export them here. Combine their
// relations with authRelations below so `db.query` knows about all of them.
export { authRelations as relations } from "./auth";
