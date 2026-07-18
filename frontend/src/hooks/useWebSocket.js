import { useCallback, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { buildSocketUrl } from '../services/ws/socketManager'

const RECONNECT_DELAY_MS = 3000

/**
 * Opens a Channels WebSocket at `path` (e.g. "/ws/bookings/12/") for as long
 * as the component is mounted and the user is authenticated, reconnecting
 * automatically on drop. `onMessage` receives each parsed JSON frame; the
 * returned `send` function JSON-encodes and writes to the socket if open.
 */
export default function useWebSocket(path, { onMessage, enabled = true } = {}) {
  const accessToken = useSelector((s) => s.auth.accessToken)
  const onMessageRef = useRef(onMessage)
  const socketRef = useRef(null)
  onMessageRef.current = onMessage

  useEffect(() => {
    if (!enabled || !accessToken || !path) return undefined

    let reconnectTimer
    let closedByEffect = false

    const connect = () => {
      const socket = new WebSocket(buildSocketUrl(path, accessToken))
      socketRef.current = socket
      socket.onmessage = (event) => {
        try {
          onMessageRef.current?.(JSON.parse(event.data))
        } catch {
          // ignore malformed frames
        }
      }
      socket.onclose = () => {
        if (!closedByEffect) reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS)
      }
    }

    connect()

    return () => {
      closedByEffect = true
      clearTimeout(reconnectTimer)
      socketRef.current?.close()
      socketRef.current = null
    }
  }, [path, accessToken, enabled])

  return useCallback((payload) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(payload))
    }
  }, [])
}
