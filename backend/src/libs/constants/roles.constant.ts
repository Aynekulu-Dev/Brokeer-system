// Plain constants (no NestJS/framework dependency) so they can be imported
// by anything: schema files, DTOs, guards, or even shared with a future
// mobile client without pulling in Nest.
export const ROLES = {
  ADMIN: 'ADMIN',
  CUSTOMER: 'CUSTOMER',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
