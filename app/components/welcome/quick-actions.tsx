'use client'
import type { FC } from 'react'
import React from 'react'
import {
  BookOpenIcon,
  CalculatorIcon,
  LightBulbIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'

/**
 * The four routes the chatflow actually supports. Each chip starts the chat
 * and puts a sentence opener in the composer, so the student only has to type
 * the question itself. The labels are the tutor's capabilities, not decoration:
 * QUESTION, TOPIC, HINT_REQUEST and EXPLANATION_REQUEST.
 */
export interface IQuickAction {
  label: string
  hint: string
  preset: string
  Icon: typeof CalculatorIcon
}

const ACTIONS: IQuickAction[] = [
  {
    label: 'Solve a question',
    hint: 'Get numbered working and a checked final answer',
    preset: 'Solve: ',
    Icon: CalculatorIcon,
  },
  {
    label: 'Teach me a topic',
    hint: 'Study plan, worked examples and an answer framework',
    preset: 'Teach me the topic: ',
    Icon: BookOpenIcon,
  },
  {
    label: 'Give me a hint',
    hint: 'One next step, never the final answer',
    preset: 'Give me a hint for this step: ',
    Icon: LightBulbIcon,
  },
  {
    label: 'Explain a concept',
    hint: 'A plain-language explanation with an example',
    preset: 'Explain this concept: ',
    Icon: SparklesIcon,
  },
]

const QuickActions: FC<{ onPick: (preset: string) => void }> = ({ onPick }) => {
  return (
    <div className='mt-6 flex flex-wrap items-center justify-center gap-2'>
      {ACTIONS.map(({ label, hint, preset, Icon }) => (
        <button
          key={label}
          type='button'
          title={hint}
          onClick={() => onPick(preset)}
          className='group flex items-center gap-2 rounded-full border border-[#26262d] bg-[#121216] px-3.5 py-2 text-[12.5px] text-zinc-300 transition-colors hover:border-[#3a3a44] hover:bg-[#1b1b21] hover:text-zinc-100'
        >
          <Icon className='h-4 w-4 text-zinc-500 group-hover:text-[#e8b563]' />
          {label}
        </button>
      ))}
    </div>
  )
}

export default QuickActions
