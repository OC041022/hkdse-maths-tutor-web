import React from 'react'
import type { FC } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ChatBubbleOvalLeftEllipsisIcon,
  PlusIcon,
} from '@heroicons/react/24/outline'
import {
  ChatBubbleOvalLeftEllipsisIcon as ChatBubbleOvalLeftEllipsisSolidIcon,
} from '@heroicons/react/24/solid'
import BrandMark from '@/app/components/base/brand-mark'
import { API_KEY, APP_ID, APP_INFO } from '@/config'
// import Card from './card'
import type { ConversationItem } from '@/types/app'

function classNames(...classes: any[]) {
  return classes.filter(Boolean).join(' ')
}

const MAX_CONVERSATION_LENTH = 20

export interface ISidebarProps {
  copyRight: string
  currentId: string
  onCurrentIdChange: (id: string) => void
  list: ConversationItem[]
}

const Sidebar: FC<ISidebarProps> = ({
  currentId,
  onCurrentIdChange,
  list,
}) => {
  const { t } = useTranslation()
  const isConfigured = Boolean(APP_ID && API_KEY)

  return (
    <div
      className="shrink-0 flex flex-col overflow-y-auto bg-[#0d0d10] pc:w-[260px] tablet:w-[208px] mobile:w-[260px] border-r border-[#1b1b21] tablet:h-[calc(100vh_-_3rem)] mobile:h-screen"
    >
      {/* identity */}
      <div className="flex items-start gap-3 px-4 pt-4 pb-3">
        <BrandMark size="sm" className="mt-0.5" />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold tracking-tight text-zinc-100">
            {APP_INFO.title}
          </div>
          <div className="truncate text-[11px] leading-4 text-zinc-500">
            AI maths tutor
          </div>
        </div>
      </div>

      {/* new chat */}
      {list.length < MAX_CONVERSATION_LENTH && (
        <div className="px-3 pb-4">
          <button
            onClick={() => onCurrentIdChange('-1')}
            className="group flex h-9 w-full items-center gap-2 rounded-lg border border-[#26262d] bg-[#141418] px-3 text-[13px] font-medium text-zinc-200 transition-colors hover:border-[#33333c] hover:bg-[#1a1a20]"
          >
            <PlusIcon className="h-4 w-4 text-zinc-400 group-hover:text-zinc-200" />
            {t('app.chat.newChat')}
          </button>
        </div>
      )}

      {/* chats */}
      <div className="px-3 pb-2">
        <div className="px-1 text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-600">
          Chats
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
        {list.length === 0 && (
          <p className="px-2 py-1 text-[12px] leading-5 text-zinc-600">
            Your conversations will appear here.
          </p>
        )}
        {list.map((item) => {
          const isCurrent = item.id === currentId
          const ItemIcon = isCurrent
            ? ChatBubbleOvalLeftEllipsisSolidIcon
            : ChatBubbleOvalLeftEllipsisIcon
          return (
            <div
              onClick={() => onCurrentIdChange(item.id)}
              key={item.id}
              className={classNames(
                isCurrent
                  ? 'bg-[#1a1a20] text-zinc-100'
                  : 'text-zinc-400 hover:bg-[#141418] hover:text-zinc-200',
                'group flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px]',
              )}
            >
              <ItemIcon
                className={classNames(
                  isCurrent ? 'text-[#e8b563]' : 'text-zinc-600 group-hover:text-zinc-400',
                  'h-4 w-4 flex-shrink-0',
                )}
                aria-hidden="true"
              />
              <span className="truncate">{item.name}</span>
            </div>
          )
        })}
      </nav>

      {/* status */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#1b1b21] px-4 py-3">
        <span className="flex items-center gap-2 text-[10.5px] text-zinc-500">
          <span
            className={classNames(
              'h-1.5 w-1.5 rounded-full',
              isConfigured ? 'bg-emerald-400' : 'bg-amber-400',
            )}
          />
          {isConfigured ? 'API connected' : 'Setup needed'}
        </span>
        <span className="text-[9.5px] uppercase tracking-[0.14em] text-zinc-700">
          FYP
        </span>
      </div>
    </div>
  )
}

export default React.memo(Sidebar)
