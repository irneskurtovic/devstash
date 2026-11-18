// `where` filter for records owned by one user (items, collections). Every query takes the signed-in
// user's id from the session; ids sent by the browser are never trusted for ownership.
export function userScope(userId: string) {
  return { userId };
}
