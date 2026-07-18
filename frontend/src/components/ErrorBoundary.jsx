import { Component } from 'react'
import Button from './ui/Button'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('Unhandled UI error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8 text-center">
          <h2>Something went wrong</h2>
          <p className="text-slate max-w-sm">
            An unexpected error occurred. Try reloading the page — if this keeps happening, please contact support.
          </p>
          <Button onClick={() => this.setState({ error: null }) || window.location.reload()}>Reload</Button>
        </div>
      )
    }
    return this.props.children
  }
}
