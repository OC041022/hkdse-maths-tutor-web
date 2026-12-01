'use client'
import type { StreamdownProps } from 'streamdown'
import { Streamdown } from 'streamdown'
import remarkMath from 'remark-math'
import 'katex/dist/katex.min.css'

/**
 * streamdown ships remark-math with `singleDollarTextMath: false`, so only
 * `$$...$$` is treated as maths and `$x^2$` is printed as literal dollars.
 *
 * The `remarkPlugins` prop is appended *after* streamdown's defaults
 * (`[[gfm], [remarkMath, { singleDollarTextMath: false }], ...ours]`), and
 * micromark's construct map is merged with later entries winning. Passing
 * remark-math again with the option enabled therefore switches inline maths on
 * without forking the renderer.
 */
const remarkPlugins: NonNullable<StreamdownProps['remarkPlugins']> = [
  [remarkMath, { singleDollarTextMath: true }],
]

interface StreamdownMarkdownProps {
  content: string
  className?: string
}

export function StreamdownMarkdown({ content, className = '' }: StreamdownMarkdownProps) {
  return (
    <div className={`streamdown-markdown ${className}`}>
      <Streamdown remarkPlugins={remarkPlugins}>{content}</Streamdown>
    </div>
  )
}

export default StreamdownMarkdown
