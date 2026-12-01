import type { FC } from 'react'
import React from 'react'
import {
  Bars3Icon,
  PencilSquareIcon,
} from '@heroicons/react/24/solid'
import BrandMark from '@/app/components/base/brand-mark'

export interface IHeaderProps {
  title: string
  isMobile?: boolean
  onShowSideBar?: () => void
  onCreateNewChat?: () => void
}

const Header: FC<IHeaderProps> = ({
  title,
  isMobile,
  onShowSideBar,
  onCreateNewChat,
}) => {
  return (
    <div className="shrink-0 flex items-center justify-between h-12 px-3 bg-[#0b0b0d] border-b border-[#1b1b21]">
      {isMobile
        ? (
          <div
            className='flex items-center justify-center h-8 w-8 cursor-pointer rounded-md hover:bg-[#1a1a20]'
            onClick={() => onShowSideBar?.()}
          >
            <Bars3Icon className="h-4 w-4 text-zinc-400" />
          </div>
        )
        : <div></div>}
      <div className='flex items-center space-x-2.5'>
        <BrandMark size="sm" />
        <div className="text-sm font-medium tracking-tight text-zinc-200">{title}</div>
        <span className='hidden tablet:inline text-[10px] uppercase tracking-[0.14em] text-zinc-600'>
          Core
        </span>
      </div>
      {isMobile
        ? (
          <div
            className='flex items-center justify-center h-8 w-8 cursor-pointer rounded-md hover:bg-[#1a1a20]'
            onClick={() => onCreateNewChat?.()}
          >
            <PencilSquareIcon className="h-4 w-4 text-zinc-400" />
          </div>)
        : <div></div>}
    </div>
  )
}

export default React.memo(Header)
