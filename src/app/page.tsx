import GlobeSceneWrapper from '@/components/Globe/GlobeSceneWrapper';

export const metadata = {
  title: 'Interactive 3D Globe Viewer',
  description: 'Enterprise-grade real-time interactive 3D globe visualization',
};

export default function Home() {
  return (
    <main className="w-full h-screen bg-black overflow-hidden relative">
      <GlobeSceneWrapper />
    </main>
  );
}
