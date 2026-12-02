import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { client, getInfo, setSession } from '@/app/api/utils/common'

export async function GET(request: NextRequest) {
  const { sessionId, user } = getInfo(request)
  const { searchParams } = new URL(request.url)
  const conversationId = searchParams.get('conversation_id')
  const headers = setSession(sessionId)

  if (!conversationId)
  { return NextResponse.json({ limit: 20, has_more: false, data: [] }, { headers }) }

  try {
    const { data }: any = await client.getConversationMessages(user, conversationId)
    return NextResponse.json(data, { headers })
  }
  catch (error: any) {
    // A stored conversation id can outlive the session that created it: the
    // student cleared cookies, opened a different browser, or the conversation
    // was deleted in Dify. Dify answers 404 and the template would surface a
    // 500, which the chat then renders as an error instead of "no messages".
    // An empty transcript is the honest answer; the client falls back to a new
    // chat on its own.
    return NextResponse.json(
      { limit: 20, has_more: false, data: [], error: error?.message },
      { headers },
    )
  }
}
