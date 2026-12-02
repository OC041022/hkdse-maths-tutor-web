import type { NextRequest } from 'next/server'
import { client, getInfo, setSession } from '@/app/api/utils/common'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const {
    inputs,
    query,
    files,
    conversation_id: conversationId,
    response_mode: responseMode,
  } = body
  const { sessionId, user } = getInfo(request)
  const res = await client.createChatMessage(inputs, query, user, responseMode, conversationId, files)
  // The first message is what creates the conversation. Return the session
  // cookie here too, so a browser that skipped /api/parameters still gets an
  // identity it will keep after it is closed.
  return new Response(res.data as any, { headers: setSession(sessionId) })
}
