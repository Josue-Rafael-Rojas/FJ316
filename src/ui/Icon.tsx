export type IconName =
  | 'whatsapp'
  | 'menu'
  | 'close'
  | 'search'
  | 'car'
  | 'prev'
  | 'next'
  | 'pause'
  | 'play'
  | 'filter'
  | 'check'
  | 'store'
  | 'chat'
  | 'layers'

const PATHS: Record<IconName, string> = {
  whatsapp:
    'M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm0 1.6a7.4 7.4 0 1 1-3.8 13.8l-.3-.2-2.7.7.7-2.6-.2-.3A7.4 7.4 0 0 1 12 4.6Zm-3 3.6c-.2 0-.5 0-.7.3-.3.3-1 .9-1 2.2s1 2.6 1.1 2.7c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5 0 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4l-.5-.3-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1-.4-2-1.2-.7-.7-1.2-1.5-1.4-1.7-.1-.3 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4H9Z',
  menu: 'M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z',
  close: 'm6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z',
  search: 'M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
  car: 'M6.5 5h11l2.2 6H21v6h-2v2h-3v-2H8v2H5v-2H3v-6h1.3L6.5 5Zm1.4 2-1.5 4h11.2l-1.5-4H7.9ZM6.5 13a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm11 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z',
  prev: 'M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z',
  next: 'M8.6 5.4 10 4l8 8-8 8-1.4-1.4 6.6-6.6z',
  pause: 'M7 5h3.5v14H7zm6.5 0H17v14h-3.5z',
  play: 'M8 5v14l11-7z',
  filter: 'M3 5h18v2l-7 7v5l-4 2v-7L3 7z',
  check: 'm9.5 16.2-4.2-4.2-1.4 1.4 5.6 5.6L21 7.4 19.6 6z',
  store: 'M4 4h16l1 5a3 3 0 0 1-2 2.8V20H5v-8.2A3 3 0 0 1 3 9l1-5Zm3 9v5h4v-5H7Zm6 0v3h4v-3h-4Z',
  chat: 'M4 4h16v12H8l-4 4V4Zm4 5v2h8V9H8Z',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-7.2 8.7L12 15.7l7.2-4 1.8 1-9 5-9-5 1.8-1Zm0 4L12 19.7l7.2-4 1.8 1-9 5-9-5 1.8-1Z',
}

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} fill="currentColor" />
    </svg>
  )
}
