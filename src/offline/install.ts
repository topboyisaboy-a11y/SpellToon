import { create } from 'zustand';

interface InstallEvent extends Event { prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }> }
/** True when SpellTune was opened from the home screen. */
export const fromHome = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** The browser's own question, kept until a parent taps our button. */
export const useInstall = create<{ event: InstallEvent | null; done: boolean }>(() => ({ event: null, done: fromHome }));
addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); useInstall.setState({ event: event as InstallEvent }); });
addEventListener('appinstalled', () => useInstall.setState({ event: null, done: true }));
