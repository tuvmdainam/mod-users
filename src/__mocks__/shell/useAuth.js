export function useAuth() {
  return {
    user: { id: 'mock-user-id', email: 'admin@local.dev', name: 'Admin' },
    roles: ['admin', 'developer'],
    isAuthenticated: true,
    loading: false,
    hasRole: (role) => ['admin', 'developer'].includes(role),
    login: async () => {},
    logout: () => {},
  }
}
