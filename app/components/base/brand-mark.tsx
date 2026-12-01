'use client'
import type { FC } from 'react'
import cn from 'classnames'

/**
 * The app's only piece of branding: a gold tile with a summation sign.
 * Deliberately drawn in CSS so there is no image to load and it stays crisp
 * at every size. Used in the header, the sidebar and the welcome hero.
 */
const SIZES = {
  sm: 'h-7 w-7 rounded-lg text-[13px]',
  md: 'h-10 w-10 rounded-xl text-lg',
  lg: 'h-16 w-16 rounded-2xl text-3xl',
}

export interface IBrandMarkProps {
  size?: keyof typeof SIZES
  className?: string
}

const BrandMark: FC<IBrandMarkProps> = ({ size = 'md', className }) => {
  return (
    <div
      className={cn(
        'flex shrink-0 select-none items-center justify-center font-semibold text-[#1a1408]',
        'bg-gradient-to-b from-[#f4cd85] to-[#d9a24b]',
        'shadow-[0_2px_12px_rgba(232,181,99,0.28)]',
        SIZES[size],
        className,
      )}
      aria-hidden='true'
    >
      <span className='-translate-y-px'>∑</span>
    </div>
  )
}

export default BrandMark
