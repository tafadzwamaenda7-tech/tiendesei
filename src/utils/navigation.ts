import { useRouter } from 'expo-router';

export function useSafeBack() {
  const router = useRouter();
  return (fallback: string = '/') => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(fallback);
    }
  };
}
