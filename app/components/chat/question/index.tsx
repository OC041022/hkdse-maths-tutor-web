'use client'
import type { FC } from 'react'
import React from 'react'
import type { IChatItem } from '../type'
import StreamdownMarkdown from '@/app/components/base/streamdown-markdown'
import ImageGallery from '@/app/components/base/image-gallery'

type IQuestionProps = Pick<IChatItem, 'id' | 'content' | 'useCurrentUserAvatar'> & {
  imgSrcs?: string[]
}

const Question: FC<IQuestionProps> = ({ id, content, imgSrcs }) => {
  return (
    <div className='flex items-start justify-end' key={id}>
      <div className='max-w-[85%] rounded-2xl rounded-tr-md border border-[#2a2a31] bg-[#1b1b21] px-4 py-3 text-[14px] leading-6 text-zinc-100'>
        {imgSrcs && imgSrcs.length > 0 && (
          <ImageGallery srcs={imgSrcs} />
        )}
        <StreamdownMarkdown content={content} />
      </div>
    </div>
  )
}

export default React.memo(Question)
