import { useFocusStore } from '@/store/focusStore';
import { Play, Pause, Brain, Coffee, StopCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/language-provider';
import { Link } from 'react-router-dom';

export function CompactFocusTimer() {
    const { t } = useLanguage();
    const {
        timeLeft,
        isActive,
        mode,
        start,
        pause,
        reset // We might use reset or just stop logic
    } = useFocusStore();

    // Format MM:SS
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    const handleToggle = () => {
        if (isActive) {
            pause();
        } else {
            start();
        }
    };

    return (
        <div
            className={cn(
                "flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-full border transition-colors",
                mode === 'work'
                    ? (isActive ? "bg-primary/10 border-primary text-primary" : "bg-muted border-transparent text-slate-600 dark:text-slate-300")
                    : (isActive ? "bg-green-500/10 border-green-500 text-green-700 dark:text-green-400" : "bg-muted border-transparent text-slate-600 dark:text-slate-300")
            )}>
            {/* A real link to the focus page (was a clickable div, unreachable by keyboard) */}
            <Link
                to="/edu/focus"
                className="flex items-center gap-2 rounded-full py-1 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title={t('focus.openTimer')}
            >
                {mode === 'work' ? (
                    <Brain className="w-3.5 h-3.5" />
                ) : (
                    <Coffee className="w-3.5 h-3.5" />
                )}
                <span className="font-mono font-bold text-sm tabular-nums">
                    {timeDisplay}
                </span>
            </Link>

            <div className="h-4 w-px bg-border/50 mx-1" />

            <button
                onClick={handleToggle}
                className="h-7 w-7 flex items-center justify-center rounded-full hover:bg-background/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title={isActive ? t('action.pause') || "Pause" : t('action.start') || "Start"}
                aria-label={isActive ? t('action.pause') || "Pause" : t('action.start') || "Start"}
            >
                {isActive ? (
                    <Pause className="w-3.5 h-3.5" />
                ) : (
                    <Play className="w-3.5 h-3.5" />
                )}
            </button>
        </div>
    );
}
