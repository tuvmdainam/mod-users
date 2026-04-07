const _listeners = {}

export const eventBus = {
  emit(event, data) {
    console.log(`[eventBus:mock] emit: ${event}`, data)
    ;(_listeners[event] || []).forEach((fn) => {
      try { fn(data) } catch (e) { console.error('[eventBus:mock] handler error:', e) }
    })
  },

  on(event, cb) {
    if (!_listeners[event]) _listeners[event] = []
    _listeners[event].push(cb)
    return () => this.off(event, cb)
  },

  off(event, cb) {
    _listeners[event] = (_listeners[event] || []).filter((fn) => fn !== cb)
  },

  once(event, cb) {
    const unsub = this.on(event, (data) => {
      cb(data)
      unsub()
    })
    return unsub
  },
}
