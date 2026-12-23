import { cn } from '@/lib/class-names'

/** CloudForge's mark, drawn in the current text colour. */
export function CloudForgeIcon({
  size,
  className
}: {
  size?: number
  className?: string
}): React.JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="37.56 37.56 300.5 300.5"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className={cn('text-current', className)}
    >
      <g fill="currentColor" transform="translate(-54.1875 -93.4375)">
        <polygon points="132,131 389,131 370.5,217 199,217 180.5,303 95,303" />
        <polygon points="232.5,260 318.5,260 300,345.5 214,345.5" />
        <polygon points="128.5,345.5 214,345.5 195.5,431.5 110,431.5" />
      </g>
    </svg>
  )
}
