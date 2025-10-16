import * as React from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-xl border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-3',
  {
    variants: {
      variant: {
        default: 'bg-black text-white border-black hover:opacity-90',
        secondary: 'bg-gray-100 text-gray-900 border-gray-200 hover:bg-gray-200',
        outline: 'bg-transparent text-gray-900 border-gray-300 hover:bg-gray-100',
        ghost: 'bg-transparent border-transparent text-gray-900 hover:bg-gray-100',
        link: 'text-blue-600 underline-offset-4 hover:underline border-transparent',
        destructive: 'bg-red-600 text-white border-red-600 hover:bg-red-700',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? 'span' : 'button'
  return (
    <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  )
})
Button.displayName = 'Button'

export { Button, buttonVariants }
