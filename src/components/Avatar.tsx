interface Props {
  name: string
  color: string
  size?: 'sm' | 'md'
}

export function Avatar({ name, color, size = 'sm' }: Props) {
  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const dim = size === 'sm' ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 text-xs'

  return (
    <div
      className={`${dim} rounded-full flex items-center justify-center font-semibold flex-shrink-0 ring-2 ring-surface-2`}
      style={{ background: color + '33', color }}
      title={name}
    >
      {initials}
    </div>
  )
}
