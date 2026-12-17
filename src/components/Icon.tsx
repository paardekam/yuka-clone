const PATHS = {
  scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9v6M12 9v6M16 9v6',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  hist: 'M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5M3.5 4v4.5H8M12 8v4.5l3 1.5',
  chev: 'M15 5l-7 7 7 7',
  chevr: 'M9 5l7 7-7 7',
  boltoff: 'M13 2L5 13.5h6L10 22l8-11.5h-6zM3 3l18 18',
  bolt: 'M13 2L5 13.5h6L10 22l8-11.5h-6z',
  kbd: 'M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM7 10h.01M11 10h.01M15 10h.01M7 14h10',
  again: 'M20 11a8 8 0 0 0-14-4.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4.5L20 15M20 20v-5h-5',
  cube: 'M12 3l7.5 4.2v8.6L12 20l-7.5-4.2V7.2zM4.5 7.2L12 11.5l7.5-4.3M12 11.5V20',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  salt: 'M8 8h8l1 3v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8zM9 4h6a1 1 0 0 1 1 1v3H8V5a1 1 0 0 1 1-1zM10 5.8h.01M12 5.8h.01M14 5.8h.01',
  factory: 'M3 20V9l6 4V9l6 4V4h6v16zM7 17h2M12 17h2M17 17h1',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3M7.5 15h9',
  plus: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  x: 'M6 6l12 12M18 6L6 18',
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z',
  share: 'M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5',
  flipcam: 'M4 7.5h3.2l1.3-2h7l1.3 2H20a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1zM8.4 13.2a3.8 3.8 0 0 1 6.6-1.6M15.2 9.6v2.2H13M15.6 13.8a3.8 3.8 0 0 1-6.6 1.6M8.8 17.4v-2.2H11',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20, weight = 1.75, filled = false }: { name: IconName; size?: number; weight?: number; filled?: boolean }) {
  return (
    <svg
      className="ic"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
