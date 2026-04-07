export const errorReporter = {
  report(error, context = {}) {
    console.error('[errorReporter:mock]', context.scope || 'mod-users', error)
  },
}
