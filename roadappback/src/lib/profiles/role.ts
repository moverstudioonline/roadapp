export function toProfileRoles(role: string): string[] {
  return [role];
}

export function profileHasRole(role: unknown, expected: string): boolean {
  if (Array.isArray(role)) {
    return role.includes(expected);
  }

  return role === expected;
}
