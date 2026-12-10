import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Ha ocurrido un error inesperado.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('GyC ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] text-[#171614] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5E1D8] p-8">
            <p className="text-xs tracking-widest uppercase text-[#8B6B42] mb-2">GyC Perfumes</p>
            <h1 className="font-display text-3xl font-medium mb-3">
              No pudimos completar esta operación
            </h1>
            <p className="text-sm text-[#57534E] mb-6 leading-relaxed">
              Ocurrió un inconveniente al conectar con el servicio de pedidos. Por favor recarga la página o intenta de nuevo.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#171614] text-[#F8F7F4] text-sm font-medium hover:bg-[#2C2A26] transition-colors cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
