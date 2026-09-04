import { useState, useEffect, useRef } from 'react';
import { Accessibility, X, Sun, Moon, Type, Eye, ShieldAlert, Sparkles } from 'lucide-react';

export function AccessibilityWidget() {
  const [open, setOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [textSize, setTextSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [dyslexicFont, setDyslexicFont] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [grayscale, setGrayscale] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Load saved preferences from localStorage on mount
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('a11y-dark-mode') === 'true';
    const savedTextSize = (localStorage.getItem('a11y-text-size') as 'normal' | 'large' | 'xlarge') || 'normal';
    const savedDyslexic = localStorage.getItem('a11y-dyslexic') === 'true';
    const savedContrast = localStorage.getItem('a11y-contrast') === 'true';
    const savedGrayscale = localStorage.getItem('a11y-grayscale') === 'true';

    setDarkMode(savedDarkMode);
    setTextSize(savedTextSize);
    setDyslexicFont(savedDyslexic);
    setHighContrast(savedContrast);
    setGrayscale(savedGrayscale);

    // Apply values
    applyDarkMode(savedDarkMode);
    applyTextSize(savedTextSize);
    applyDyslexicFont(savedDyslexic);
    applyHighContrast(savedContrast);
    applyGrayscale(savedGrayscale);
  }, []);

  // Close panel if clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const applyDarkMode = (state: boolean) => {
    if (state) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('a11y-dark-mode', String(state));
  };

  const applyTextSize = (size: 'normal' | 'large' | 'xlarge') => {
    const classes = ['font-size-large', 'font-size-xlarge'];
    document.documentElement.classList.remove(...classes);
    if (size === 'large') {
      document.documentElement.classList.add('font-size-large');
    } else if (size === 'xlarge') {
      document.documentElement.classList.add('font-size-xlarge');
    }
    localStorage.setItem('a11y-text-size', size);
  };

  const applyDyslexicFont = (state: boolean) => {
    if (state) {
      document.documentElement.classList.add('dyslexic-font');
    } else {
      document.documentElement.classList.remove('dyslexic-font');
    }
    localStorage.setItem('a11y-dyslexic', String(state));
  };

  const applyHighContrast = (state: boolean) => {
    if (state) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
    localStorage.setItem('a11y-contrast', String(state));
  };

  const applyGrayscale = (state: boolean) => {
    if (state) {
      document.documentElement.classList.add('grayscale-mode');
    } else {
      document.documentElement.classList.remove('grayscale-mode');
    }
    localStorage.setItem('a11y-grayscale', String(state));
  };

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    applyDarkMode(next);
  };

  const cycleTextSize = () => {
    let next: 'normal' | 'large' | 'xlarge' = 'normal';
    if (textSize === 'normal') next = 'large';
    else if (textSize === 'large') next = 'xlarge';
    setTextSize(next);
    applyTextSize(next);
  };

  const toggleDyslexic = () => {
    const next = !dyslexicFont;
    setDyslexicFont(next);
    applyDyslexicFont(next);
  };

  const toggleContrast = () => {
    const next = !highContrast;
    setHighContrast(next);
    applyHighContrast(next);
  };

  const toggleGrayscale = () => {
    const next = !grayscale;
    setGrayscale(next);
    applyGrayscale(next);
  };

  const resetAll = () => {
    setDarkMode(false);
    setTextSize('normal');
    setDyslexicFont(false);
    setHighContrast(false);
    setGrayscale(false);

    applyDarkMode(false);
    applyTextSize('normal');
    applyDyslexicFont(false);
    applyHighContrast(false);
    applyGrayscale(false);
  };

  return (
    <div className="fixed bottom-6 left-6 z-[9999] flex flex-col items-start">
      {open && (
        <div 
          ref={panelRef}
          className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-5 w-80 mb-3 animate-in slide-in-from-bottom duration-200"
          role="dialog"
          aria-label="Accessibility settings"
        >
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
            <h4 className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Accessibility className="w-5 h-5 text-blue-600" />
              Accessibility Tools
            </h4>
            <button 
              onClick={() => setOpen(false)}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3.5">
            {/* Dark Mode */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-gray-500" />}
                Dark Mode
              </span>
              <button
                onClick={toggleDarkMode}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode ? 'bg-blue-600' : 'bg-gray-200 dark:bg-zinc-700'
                }`}
                aria-label="Toggle dark mode"
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* Text Size */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Type className="w-4 h-4 text-blue-500" />
                Text Size
              </span>
              <button
                onClick={cycleTextSize}
                className="px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-800 dark:text-gray-200 rounded-lg transition-colors border border-gray-200 dark:border-zinc-700 capitalize"
              >
                {textSize === 'normal' ? 'Normal' : textSize === 'large' ? 'Large' : 'Extra Large'}
              </button>
            </div>

            {/* Dyslexia Friendly */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                Dyslexic Friendly
              </span>
              <button
                onClick={toggleDyslexic}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  dyslexicFont ? 'bg-blue-600' : 'bg-gray-200 dark:bg-zinc-700'
                }`}
                aria-label="Toggle dyslexic font"
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${dyslexicFont ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* High Contrast */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-500" />
                High Contrast
              </span>
              <button
                onClick={toggleContrast}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  highContrast ? 'bg-blue-600' : 'bg-gray-200 dark:bg-zinc-700'
                }`}
                aria-label="Toggle high contrast"
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${highContrast ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* Grayscale */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-indigo-500" />
                Grayscale
              </span>
              <button
                onClick={toggleGrayscale}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  grayscale ? 'bg-blue-600' : 'bg-gray-200 dark:bg-zinc-700'
                }`}
                aria-label="Toggle grayscale mode"
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${grayscale ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <button
              onClick={resetAll}
              className="w-full text-center text-xs font-semibold text-red-500 hover:text-red-600 border border-red-200 hover:bg-red-50 dark:hover:bg-red-950/20 py-2 rounded-lg transition-colors mt-2"
            >
              Reset to Defaults
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-xl hover:shadow-2xl active:scale-95 transition-all duration-150 border-2 border-white dark:border-zinc-800"
        aria-label="Accessibility panel"
      >
        <Accessibility className="w-7 h-7" />
      </button>
    </div>
  );
}
