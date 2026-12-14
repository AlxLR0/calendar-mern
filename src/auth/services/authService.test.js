import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it, vi } from 'vitest'
import { authService } from './authService.js'

const response = (payload, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => JSON.stringify(payload),
})

describe('authService', () => {
  beforeEach(() => {
    globalThis.localStorage = {
      values: new Map(),
      getItem(key) {
        return this.values.get(key) ?? null
      },
      setItem(key, value) {
        this.values.set(key, value)
      },
      removeItem(key) {
        this.values.delete(key)
      },
    }
    vi.stubEnv('VITE_API_URL', 'https://api.example.test/api')
  })

  afterEach(() => {
    delete globalThis.localStorage
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('logs in with the backend contract and persists the session', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response({
      ok: true,
      uid: 'user-1',
      name: 'Alex',
      token: 'session-token',
    })))

    const session = await authService.login({ email: 'alex@example.test', password: 'password' })
    authService.saveSession(session)
    const [url, options] = fetch.mock.calls[0]

    assert.equal(url, 'https://api.example.test/api/auth')
    assert.equal(options.method, 'POST')
    assert.deepEqual(JSON.parse(options.body), {
      email: 'alex@example.test',
      password: 'password',
    })
    assert.deepEqual(authService.getStoredSession(), session)
  })

  it('renews a token without replacing stored user details', async () => {
    const session = { token: 'old-token', uid: 'user-1', name: 'Alex' }
    authService.saveSession(session)
    vi.stubGlobal('fetch', vi.fn(async () => response({ ok: true, token: 'new-token' })))

    const renewedToken = await authService.renew(session.token)
    const [url, options] = fetch.mock.calls[0]

    assert.equal(url, 'https://api.example.test/api/auth/renew')
    assert.equal(options.headers['x-token'], 'old-token')
    assert.equal(renewedToken, 'new-token')
    assert.deepEqual(authService.getStoredSession(), session)
  })
})
