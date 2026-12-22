import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Errore imprevisto dell’applicazione.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('App ErrorBoundary:', error);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#fafafa] p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-sm border border-neutral-200">
            <h1 className="font-display text-3xl text-brand mb-3">
              Qualcosa è andato storto
            </h1>
            <p className="text-sm text-neutral-600 mb-6 leading-relaxed">
              Si è verificato un problema nel caricamento. Riprova a ricaricare la pagina.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand text-white text-sm font-medium hover:bg-brand-dark transition-colors min-h-[44px]"
            >
              <RefreshCw className="w-4 h-4" />
              Ricarica app
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
