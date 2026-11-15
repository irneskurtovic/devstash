// Temporary until auth is in place: the dashboard shows the seeded demo user's data.
export const DEMO_USER_EMAIL = "demo@devstash.io";

// `where` filter for records owned by the current user (items, collections).
export const userScope = { user: { email: DEMO_USER_EMAIL } };
