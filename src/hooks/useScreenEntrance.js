import { useEffect, useState } from 'react';
import { InteractionManager } from 'react-native';
import { useReducedMotion } from '../components/motion';

export function useScreenEntrance() {
    const reduced = useReducedMotion();
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const task = InteractionManager.runAfterInteractions(() => {
            setReady(true);
        });
        return () => task.cancel();
    }, []);

    const staggerDelay = (index) => {
        if (reduced) return 0;
        return Math.min(index, 8) * 60;
    };

    return { ready, staggerDelay, reduced };
}
