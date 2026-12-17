import { translations } from '@/components/language-provider'

// Shown when a render error escapes a page (router errorElement) or the whole app (ErrorBoundary in main.tsx).
// It may render outside LanguageProvider, so it reads the saved language itself.
export function AppCrashScreen({ error }: { error?: unknown }) {
    const language = localStorage.getItem('vite-ui-language') === 'en' ? 'en' : 'fr'
    const tr = (key: string) => translations[language]?.[key] ?? translations.fr?.[key] ?? key
    const details = error instanceof Error ? `${error.name}: ${error.message}` : error ? String(error) : ''

    return (
        <main className="min-h-screen flex items-center justify-center bg-background text-foreground px-6">
            <div className="max-w-md w-full space-y-5" role="alert">
                <h1 className="text-2xl font-bold">{tr('crash.title')}</h1>
                <p className="text-muted-foreground">{tr('crash.desc')}</p>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => window.location.reload()}
                        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                        {tr('crash.reload')}
                    </button>
                    <a
                        href="/"
                        className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {tr('crash.home')}
                    </a>
                </div>
                {details && (
                    <details className="text-xs text-muted-foreground">
                        <summary className="cursor-pointer">{tr('crash.details')}</summary>
                        <pre className="mt-2 whitespace-pre-wrap break-words">{details}</pre>
                    </details>
                )}
            </div>
        </main>
    )
}
