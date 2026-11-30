import { MiniPlayer } from "@/components/night/MiniPlayer";
import { TopNav } from "@/components/night/TopNav";
import { AudioProvider } from "@/features/audio/AudioProvider";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <AudioProvider>
      <div className="nv-root cd-site">
        <TopNav />
        <div className="cd-stage">{children}</div>
        <MiniPlayer />
      </div>
    </AudioProvider>
  );
}
