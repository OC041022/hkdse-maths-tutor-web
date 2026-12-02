import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { client, getInfo, setSession } from '@/app/api/utils/common'

export async function GET(request: NextRequest) {
  const { sessionId, user } = getInfo(request)
  try {
    const { data } = await client.getApplicationParameters(user)
    return NextResponse.json(data as object, {
      headers: setSession(sessionId),
    })
  }
  catch (error) {
    // Keep the identity even when Dify is unreachable: losing the cookie here
    // would strand the student in a fresh conversation on the next request.
    return NextResponse.json([], { headers: setSession(sessionId) })
  }
}
