'use client'
import type { FC } from 'react'
import React from 'react'

/**
 * Shown on the welcome screen, under the start button.
 *
 * The tutor is a chatflow with five routes (question, topic, hint, explain,
 * out of scope) and it answers in the language you write in. A new student
 * cannot guess any of that from an empty text box, so the four things that
 * change how they use it are stated here, in both languages at once.
 */
interface Tip {
  en: string
  zh: string
}

const TIPS: Tip[] = [
  {
    en: 'Ask a maths question. Type or paste the whole question - the tutor shows numbered steps and ends with one final answer.',
    zh: '直接問數學題。輸入或貼上完整題目，導師會列出逐步解法，最後給出一個答案。',
  },
  {
    en: 'Or ask for a topic to revise, e.g. "Teach me quadratic equations". You get a study plan, worked examples and an answer framework.',
    zh: '也可以要求溫習某個課題，例如「教我二次方程」。你會得到溫習計劃、例題和答題框架。',
  },
  {
    en: 'Look for the verified badge. It means the final answer was checked symbolically, not just written by the model.',
    zh: '留意「已核對」標記。這代表最終答案經過符號運算核對，而不只是模型寫出來的。',
  },
  {
    en: 'Write in English or Chinese - the tutor replies in the language of your question.',
    zh: '用英文或中文發問都可以，導師會用你提問的語言回答。',
  },
]

const UsageGuide: FC = () => {
  return (
    <div className='mt-6 rounded-xl border border-[#222228] bg-[#101014] px-4 py-3.5'>
      <div className='flex items-baseline justify-between gap-2'>
        <div className='text-[12px] font-medium text-zinc-300'>How to use</div>
        <div className='text-[11px] text-zinc-600'>使用說明</div>
      </div>
      <ol className='mt-2.5 space-y-2'>
        {TIPS.map((tip, index) => (
          <li key={index} className='flex gap-2.5'>
            <span className='mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2a2316] text-[10.5px] font-semibold text-[#e8b563]'>
              {index + 1}
            </span>
            <div className='min-w-0'>
              <p className='text-[12.5px] leading-5 text-zinc-400'>{tip.en}</p>
              <p className='text-[12.5px] leading-5 text-zinc-600'>{tip.zh}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default UsageGuide
