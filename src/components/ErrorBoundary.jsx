import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected error' }
  }

  componentDidCatch(error, info) {
    console.error('Meera Enterprise UI error:', error, info)
  }

  handleReload = () => {
    try {
      this.setState({ hasError: false, errorMessage: '' })
      window.location.href = '/'
    } catch {
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-[#141714] flex flex-col items-center justify-center px-6 text-center">
          <img src="/meera-logo.png" alt="Meera Enterprise" className="h-14 w-auto object-contain mb-6" />
          <h1 className="font-serif text-3xl sm:text-4xl font-light mb-2">Something went wrong</h1>
          <p className="text-sm text-[#646C60] max-w-sm mb-6">
            We hit a temporary hiccup on this screen. Tap below to return to the store safely.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="bg-[#2E4F24] text-white text-xs font-semibold uppercase tracking-[0.2em] px-7 py-3.5 rounded-lg"
          >
            Reload Storefront
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
