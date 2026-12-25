/** Unique key sent with a create/payment request; the server stores the first result for
 *  this key and returns it again on a retry / double click — never a second record. */
export const newIdempotencyKey = (): string => {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch { /* fall through */ }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
};
