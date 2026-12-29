import { useSyncExternalStore } from "react";
import { type VideoFormat, writableFormats } from "@/lib/video/formats";

let known: VideoFormat[] | null = null;
const never = () => () => undefined;

/** What this browser can record. Null on the server and in the first render, so that both match. */
export const useWritableFormats = (): VideoFormat[] | null => useSyncExternalStore(never, () => (known ??= writableFormats()), () => null);
