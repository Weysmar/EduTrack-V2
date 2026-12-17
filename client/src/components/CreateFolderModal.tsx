import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Loader2 } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { folderQueries } from '@/lib/api/queries'
import { useLanguage } from '@/components/language-provider'

interface CreateFolderModalProps {
    isOpen: boolean
    onClose: () => void
    profileId: string
}

// Replaces the browser's window.prompt(): themed, labelled, validates the name, keeps it after an error
export function CreateFolderModal({ isOpen, onClose, profileId }: CreateFolderModalProps) {
    const { t } = useLanguage()
    const [name, setName] = useState('')
    const queryClient = useQueryClient()

    useEffect(() => {
        if (isOpen) setName('')
    }, [isOpen])

    useEffect(() => {
        if (!isOpen) return
        const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [isOpen, onClose])

    const createFolderMutation = useMutation({
        mutationFn: folderQueries.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['folders'] })
            toast.success(t('folder.create.success'))
            onClose()
        },
        onError: () => {
            toast.error(t('folder.create.error'))
        }
    })

    if (!isOpen) return null

    const trimmed = name.trim()
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!trimmed) return
        createFolderMutation.mutate({ name: trimmed, profileId })
    }

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-folder-title"
                className="relative w-full max-w-md bg-card border rounded-xl shadow-2xl p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    aria-label={t('action.cancel')}
                    className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <X className="h-5 w-5" />
                </button>

                <h2 id="create-folder-title" className="text-lg font-bold text-foreground mb-5">
                    {t('folder.new')}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="create-folder-name" className="text-sm font-medium text-foreground">
                            {t('folder.create.name')}
                        </label>
                        <input
                            id="create-folder-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoFocus
                            autoComplete="off"
                            disabled={createFolderMutation.isPending}
                            className="w-full px-3.5 py-2 rounded-lg border bg-background text-foreground text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:opacity-50"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={createFolderMutation.isPending}
                            className="px-4 py-2 rounded-lg border hover:bg-muted text-sm font-medium disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t('action.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={createFolderMutation.isPending || !trimmed}
                            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                            {createFolderMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                            {t('folder.create.submit')}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    )
}
