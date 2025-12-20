import * as React from "react"
import { ChevronsLeftRight } from "lucide-react"

import { cn } from "@/lib/utils"

interface BeforeAfterProps extends React.HTMLAttributes<HTMLDivElement> {
  beforeImage: string
  afterImage: string
  beforeLabel?: string
  afterLabel?: string
  onValueChange?: (value: number) => void
}

type State = {
  isResizing: boolean
  position: number
}

type Action =
  | { type: "START_RESIZING" }
  | { type: "STOP_RESIZING" }
  | { type: "SET_POSITION"; payload: number }

const initialState: State = {
  isResizing: false,
  position: 50,
}

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "START_RESIZING":
      return { ...state, isResizing: true }
    case "STOP_RESIZING":
      return { ...state, isResizing: false }
    case "SET_POSITION":
      return { ...state, position: Math.min(100, Math.max(0, action.payload)) }
    default:
      return state
  }
}

export function BeforeAfter({
  beforeImage,
  afterImage,
  beforeLabel = "Avant",
  afterLabel = "Après",
  className,
  onValueChange,
  ...props
}: BeforeAfterProps) {
  const [state, dispatch] = React.useReducer(reducer, initialState)
  const containerRef = React.useRef<HTMLDivElement>(null)

  const handleMove = React.useCallback(
    (clientX: number) => {
      if (!containerRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      const x = clientX - rect.left
      const percentage = (x / rect.width) * 100

      dispatch({ type: "SET_POSITION", payload: percentage })
      onValueChange?.(percentage)
    },
    [onValueChange]
  )

  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      dispatch({ type: "START_RESIZING" })
      handleMove(e.clientX)
    },
    [handleMove]
  )

  const handleTouchStart = React.useCallback(
    (e: React.TouchEvent) => {
      dispatch({ type: "START_RESIZING" })
      handleMove(e.touches[0].clientX)
    },
    [handleMove]
  )

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        dispatch({ type: "SET_POSITION", payload: state.position - 5 })
      } else if (e.key === "ArrowRight") {
        dispatch({ type: "SET_POSITION", payload: state.position + 5 })
      }
    },
    [state.position]
  )

  React.useEffect(() => {
    const handleGlobalMove = (e: MouseEvent) => {
      if (state.isResizing) {
        handleMove(e.clientX)
      }
    }

    const handleGlobalUp = () => {
      if (state.isResizing) {
        dispatch({ type: "STOP_RESIZING" })
      }
    }

    const handleGlobalTouchMove = (e: TouchEvent) => {
      if (state.isResizing) {
        handleMove(e.touches[0].clientX)
      }
    }

    if (state.isResizing) {
      window.addEventListener("mousemove", handleGlobalMove)
      window.addEventListener("mouseup", handleGlobalUp)
      window.addEventListener("touchmove", handleGlobalTouchMove)
      window.addEventListener("touchend", handleGlobalUp)
    }

    return () => {
      window.removeEventListener("mousemove", handleGlobalMove)
      window.removeEventListener("mouseup", handleGlobalUp)
      window.removeEventListener("touchmove", handleGlobalTouchMove)
      window.removeEventListener("touchend", handleGlobalUp)
    }
  }, [state.isResizing, handleMove])

  return (
    <div
      ref={containerRef}
      className={cn(
        "group relative overflow-hidden select-none touch-none cursor-ew-resize",
        className
      )}
      onKeyDown={handleKeyDown}
      role="slider"
      aria-valuenow={state.position}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      {...props}
    >
      <img
        src={afterImage}
        alt={afterLabel}
        className="block w-full h-auto"
        draggable={false}
      />

      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          clipPath: `inset(0 ${100 - state.position}% 0 0)`,
        }}
      >
        <img
          src={beforeImage}
          alt={beforeLabel}
          className="block w-full h-auto"
          draggable={false}
        />
      </div>

      <div
        className="absolute inset-y-0 z-20 w-0.5 cursor-ew-resize bg-white/80 shadow-[0_0_8px_rgba(0,0,0,0.3)]"
        style={{ left: `${state.position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-black/10 transition-transform hover:scale-110 active:scale-95">
          <ChevronsLeftRight className="h-5 w-5 text-neutral-600" />
        </div>
      </div>

      <div className="absolute left-3 top-3 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none">
        <span className="rounded bg-black/70 px-2 py-1 text-xs font-medium text-white">
          {beforeLabel}
        </span>
      </div>
      
      <div className="absolute right-3 top-3 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none">
        <span className="rounded bg-black/70 px-2 py-1 text-xs font-medium text-white">
          {afterLabel}
        </span>
      </div>
    </div>
  )
}
