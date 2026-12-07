export const roles = ["DONOR", "BENEFICIARY", "ADMIN"] as const;
export type Role = (typeof roles)[number];
