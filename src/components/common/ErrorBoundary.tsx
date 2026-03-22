import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = {
  children: ReactNode
}

type State = {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Erro inesperado ao iniciar a aplicação.',
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application bootstrap error:', error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <div className='flex min-h-screen items-center justify-center bg-slate-100 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100'>
        <div className='w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900'>
          <div className='space-y-4'>
            <div>
              <p className='text-sm font-semibold uppercase tracking-[0.2em] text-amber-600'>Inicialização</p>
              <h1 className='mt-2 text-2xl font-bold'>O sistema encontrou um erro ao carregar</h1>
            </div>
            <p className='text-sm leading-6 text-slate-600 dark:text-slate-300'>
              {this.state.message}
            </p>
            <div className='rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800/70 dark:text-slate-300'>
              Verifique o arquivo <code className='font-mono'>.env</code> se você tiver alterado a configuração do Firebase. Nesta versão, o sistema também tenta usar a configuração padrão do projeto para evitar tela branca.
            </div>
            <div className='flex flex-wrap gap-3'>
              <button
                type='button'
                onClick={this.handleReload}
                className='inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-slate-100 dark:text-slate-900'
              >
                Recarregar sistema
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }
}
