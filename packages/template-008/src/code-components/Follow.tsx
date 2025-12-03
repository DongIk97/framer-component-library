import type { ComponentType } from "react"
import { useRef, useState, useEffect } from "react"

export function withCursorFollow(Component: ComponentType): ComponentType {
    return (props: any) => {
        const ref = useRef(null)
        const [isHovering, setIsHovering] = useState(false)
        const [position, setPosition] = useState({ left: 0, top: 0 })

        useEffect(() => {
            const handleMouseMove = (e: MouseEvent) => {
                if (!ref.current) return

                const parentRect =
                    ref.current.parentElement.getBoundingClientRect()
                const elementRect = ref.current.getBoundingClientRect()

                const left = e.clientX - parentRect.left - elementRect.width / 2
                const top = e.clientY - parentRect.top - elementRect.height / 2

                // Ensure the element stays within the viewport
                const maxX = parentRect.width - elementRect.width
                const maxY = parentRect.height - elementRect.height

                setPosition({
                    left: Math.min(Math.max(left, 0), maxX),
                    top: Math.min(Math.max(top, 0), maxY),
                })

                const isHovered =
                    left >= 0 && top >= 0 && left <= maxX && top <= maxY

                setIsHovering(isHovered)
            }

            window.addEventListener("mousemove", handleMouseMove)
            return () => {
                window.removeEventListener("mousemove", handleMouseMove)
            }
        }, [])

        return (
            <div
                ref={ref}
                style={{
                    position: "absolute", // Use absolute positioning
                    left: `${position.left}px`,
                    top: `${position.top}px`,
                    pointerEvents: "none",
                    transform: "translate(-50%, -50%)",
                }}
            >
                {isHovering && <Component {...props} />}
            </div>
        )
    }
}

