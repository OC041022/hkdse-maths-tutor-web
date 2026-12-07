'use client'
import type { ReactElement, ReactNode } from 'react'
import type { StreamdownProps } from 'streamdown'
import { Streamdown } from 'streamdown'
import remarkMath from 'remark-math'
import 'katex/dist/katex.min.css'
import { Plot, parsePlotSpec } from './plot'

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

function isElement(node: ReactNode): node is ReactElement<{ children?: ReactNode }> {
  return typeof node === 'object' && node !== null && 'props' in node
}

/** Flatten react-markdown's children (a string, or an element holding one). */
function plainText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') { return String(node) }
  if (Array.isArray(node)) { return node.map(plainText).join('') }
  if (isElement(node)) { return plainText(node.props.children) }
  return ''
}

interface CodeRendererProps {
  node?: { position?: { start: { line: number }, end: { line: number } } }
  inline?: boolean
  className?: string
  children?: ReactNode
}

function CodeBlock({ className, children }: { className?: string, children: ReactNode }) {
  return (
    <pre className="my-3 overflow-x-auto rounded-xl border border-[#2a2a31] bg-black/30 p-3 font-mono text-xs leading-5 text-zinc-300">
      <code className={className}>{children}</code>
    </pre>
  )
}

/**
 * A ```plot fenced block is drawn as an inline graph (L25). Everything else
 * falls back to the normal inline/block rendering. The model is told to emit
 * the block on its own lines before the final answer, so a spec is only
 * parsed once the fence is complete.
 */
function PlotAwareCode({ inline, className, children }: CodeRendererProps) {
  const language = /language-([\w-]+)/.exec(className ?? '')?.[1] ?? ''
  const text = plainText(children)

  if (language === 'plot') {
    const spec = parsePlotSpec(text)
    // A malformed spec is shown as text, never silently dropped.
    return spec ? <Plot spec={spec} /> : <CodeBlock className={className}>{text}</CodeBlock>
  }

  if (inline) {
    return (
      <code className={`rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] ${className ?? ''}`}>
        {children}
      </code>
    )
  }

  return <CodeBlock className={className}>{text}</CodeBlock>
}

const components = {
  code: PlotAwareCode,
} as unknown as NonNullable<StreamdownProps['components']>

interface StreamdownMarkdownProps {
  content: string
  className?: string
}

export function StreamdownMarkdown({ content, className = '' }: StreamdownMarkdownProps) {
  return (
    <div className={`streamdown-markdown ${className}`}>
      <Streamdown remarkPlugins={remarkPlugins} components={components}>
        {content}
      </Streamdown>
    </div>
  )
}

export default StreamdownMarkdown
