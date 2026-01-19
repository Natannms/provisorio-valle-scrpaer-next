import YoutubeClient from "./YoutubeClient";

export default function YoutubePage() {
  const isDev = process.env.AMBIENT?.toLowerCase() === "dev";
  return <YoutubeClient showDebug={isDev} />;
}
