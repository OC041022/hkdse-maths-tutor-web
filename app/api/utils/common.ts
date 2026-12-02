import type { NextRequest } from 'next/server'
import { ChatClient } from 'dify-client'
import { v4 } from 'uuid'
import { API_KEY, API_URL, APP_ID, APP_INFO } from '@/config'

const userPrefix = `user_${APP_ID}:`

export const getInfo = (request: NextRequest) => {
  const sessionId = request.cookies.get('session_id')?.value || v4()
  const user = userPrefix + sessionId
  return {
    sessionId,
    user,
  }
}

/**
 * How long a browser stays the same "student" to Dify.
 *
 * Dify scopes conversations to `user = user_<APP_ID>:<session_id>`, so the
 * session id is the only thing that finds a student's history again. With no
 * Max-Age the cookie is a *session* cookie and the browser deletes it on quit:
 * reload keeps the history, closing the browser loses it. One year, and Chrome
 * and Firefox cap cookie lifetime at 400 days anyway.
 */
const SESSION_MAX_AGE = 60 * 60 * 24 * 365

export const setSession = (sessionId: string) => {
  // Path=/ is explicit: without it the browser defaults to the directory of the
  // request (/api), which happens to work today and breaks the moment a route
  // moves. HttpOnly keeps it away from JavaScript, and also avoids Safari's
  // 7-day cap on cookies written by document.cookie.
  const attributes = [
    `session_id=${sessionId}`,
    'Path=/',
    `Max-Age=${SESSION_MAX_AGE}`,
    'HttpOnly',
  ]

  if (APP_INFO.disable_session_same_site) {
    // Only for embedding in an iframe, where Lax cookies are not sent.
    attributes.push('SameSite=None', 'Secure')
  }
  else {
    attributes.push('SameSite=Lax')
    // Secure would make the cookie disappear on plain http://localhost.
    if (process.env.NODE_ENV === 'production')
    { attributes.push('Secure') }
  }

  return { 'Set-Cookie': attributes.join('; ') }
}

export const client = new ChatClient(API_KEY, API_URL || undefined)
