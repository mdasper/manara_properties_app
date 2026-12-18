import { Redirect } from 'expo-router';
import { useBootstrap } from '../src/hooks/useBootstrap';
export default function Index() {
    const { isReady, targetRoute } = useBootstrap();
    if (!isReady)
        return null;
    return <Redirect href={targetRoute}/>;
}
