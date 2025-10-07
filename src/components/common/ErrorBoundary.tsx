import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center min-h-[200px] p-6">
          <div className="text-red-500 mb-2">⚠️</div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Algo deu errado
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-center">
            Ocorreu um erro inesperado. Tente recarregar a página.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}