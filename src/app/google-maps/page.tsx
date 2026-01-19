import GoogleMapsClient from "./GoogleMapsClient";

export default function GoogleMapsPage() {
  const isDev = process.env.AMBIENT?.toLowerCase() === "dev";
  return <GoogleMapsClient showDebug={isDev} />;
}
