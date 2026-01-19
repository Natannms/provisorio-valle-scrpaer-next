import InstagramClient from "./InstagramClient";

export default function InstagramPage() {
  const isDev = process.env.AMBIENT?.toLowerCase() === "dev";
  return <InstagramClient showDebug={isDev} />;
}
