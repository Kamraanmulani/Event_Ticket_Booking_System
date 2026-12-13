const DUPLICATE_KEY = 11000;

/** Runs an insert and turns a unique index violation into the caller's own error. */
export async function onDuplicateKey<T>(insert: () => Promise<T>, error: () => Error): Promise<T> {
  try {
    return await insert();
  } catch (failure) {
    // Two requests can both pass the service's check; the unique index stops the second one.
    if ((failure as { code?: number }).code === DUPLICATE_KEY) throw error();
    throw failure;
  }
}
