import React from 'react'

const paths = {
  Coffee: <><path d="M10 2v2M14 2v2M4 7h15v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7Z"/><path d="M19 9h1a3 3 0 0 1 0 6h-1M3 22h18"/></>,
  LogOut: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
  Search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  ShoppingBag: <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
  X: <path d="m18 6-12 12M6 6l12 12"/>, Plus: <path d="M12 5v14M5 12h14"/>, Minus: <path d="M5 12h14"/>,
  ChevronRight: <path d="m9 18 6-6-6-6"/>, CircleCheck: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  LoaderCircle: <><path d="M21 12a9 9 0 1 1-6.2-8.56"/></>, PackageCheck: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v9l9 5 9-5V8M12 13v9M16 16l2 2 4-4"/></>,
  Clock3: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>, Pencil: <><path d="m15 5 4 4M4 20l4-1 11-11a2.1 2.1 0 0 0-4-4L4 15l-1 5Z"/></>,
  Trash2: <><path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m4 4v7m6-7v7"/></>,
  ArrowRight: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
}
export function Icon({ name, size = 18, strokeWidth = 1.8, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>
}
export const Coffee = props => <Icon name="Coffee" {...props}/>
export const LogOut = props => <Icon name="LogOut" {...props}/>
export const Search = props => <Icon name="Search" {...props}/>
export const ShoppingBag = props => <Icon name="ShoppingBag" {...props}/>
export const X = props => <Icon name="X" {...props}/>
export const Plus = props => <Icon name="Plus" {...props}/>
export const Minus = props => <Icon name="Minus" {...props}/>
export const ChevronRight = props => <Icon name="ChevronRight" {...props}/>
export const CircleCheck = props => <Icon name="CircleCheck" {...props}/>
export const LoaderCircle = props => <Icon name="LoaderCircle" {...props}/>
export const PackageCheck = props => <Icon name="PackageCheck" {...props}/>
export const Clock3 = props => <Icon name="Clock3" {...props}/>
export const Pencil = props => <Icon name="Pencil" {...props}/>
export const Trash2 = props => <Icon name="Trash2" {...props}/>
export const ArrowRight = props => <Icon name="ArrowRight" {...props}/>
