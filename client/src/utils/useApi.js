import { useEffect, useState } from 'react'
import axios from 'axios'
import { API } from '../context/AuthContext.jsx'

// Loads one endpoint. Pass null to wait. `error` is the HTTP status, or true when the server couldn't be reached.
// Results are kept with the path they came from, so changing the path never shows the previous answer.
export default function useApi(path) {
  const [state, setState] = useState({})
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!path) return
    const request = new AbortController()
    axios.get(`${API}${path}`, { signal: request.signal })
      .then(r => setState({ path, data: r.data }))
      .catch(err => {
        if (axios.isCancel(err)) return
        // A failed refresh keeps what is already on screen.
        setState(s => (s.path === path && s.data !== undefined ? s : { path, error: err.response?.status || true }))
      })
    return () => request.abort()
  }, [path, attempt])

  const { data, error } = state.path === path ? state : {}

  return {
    data,
    error,
    loading: !!path && data === undefined && !error,
    setData: next => setState(s => ({ ...s, data: typeof next === 'function' ? next(s.data) : next })),
    reload() {
      if (error) setState({})
      setAttempt(n => n + 1)
    },
  }
}
