import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

interface BgmPlayerProps {
  bgmUrl: string;
  loopBgm: boolean;
}

export const BgmPlayer: React.FC<BgmPlayerProps> = ({ bgmUrl, loopBgm }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingAutoPlayRef = useRef(false);
  const initialLoopRef = useRef(loopBgm);

  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;

    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setError(null);
        setIsLoading(false);
        pendingAutoPlayRef.current = false;
      })
      .catch((e: unknown) => {
        console.warn("Auto-play failed", e);
        setIsPlaying(false);
        setIsLoading(false);
        if (e instanceof DOMException && e.name === "NotAllowedError") {
          pendingAutoPlayRef.current = false;
        } else {
          pendingAutoPlayRef.current = true;
        }
      });
  }, []);

  // Initialize audio element
  useEffect(() => {
    const audio = new Audio();
    audio.loop = initialLoopRef.current;
    audioRef.current = audio;

    const handleCanPlay = () => {
      setIsLoading(false);
      setError(null);
      if (pendingAutoPlayRef.current) {
        playAudio();
      }
    };

    const handleError = (e: Event) => {
      // Ignore error if src is empty or not set
      if (audioRef.current && (!audioRef.current.src || audioRef.current.src === window.location.href)) return;

      console.error("Audio error", e);
      setIsLoading(false);
      setError("Failed to load audio");
      setIsPlaying(false);
      pendingAutoPlayRef.current = false;
    };

    audio.addEventListener("canplaythrough", handleCanPlay);
    audio.addEventListener("error", handleError);

    return () => {
      audio.pause();
      audio.removeEventListener("canplaythrough", handleCanPlay);
      audio.removeEventListener("error", handleError);
      audioRef.current = null;
    };
  }, [playAudio]);

  // Handle loop flag changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = loopBgm;
    }
  }, [loopBgm]);

  // Handle URL changes
  useEffect(() => {
    if (!audioRef.current) return;

    if (!bgmUrl) {
      audioRef.current.pause();
      audioRef.current.src = "";
      setIsPlaying(false);
      setError(null);
      pendingAutoPlayRef.current = false;
      return;
    }

    setIsLoading(true);
    setError(null);
    audioRef.current.src = bgmUrl;
    audioRef.current.load();
    pendingAutoPlayRef.current = true;
    playAudio();
  }, [bgmUrl, playAudio]);

  // Toggle Play/Pause
  const togglePlay = () => {
    if (!audioRef.current || !bgmUrl || error || isLoading) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      pendingAutoPlayRef.current = false;
    } else {
      pendingAutoPlayRef.current = false;
      playAudio();
    }
  };

  const isGrayed = !!error || !bgmUrl;
  const isDisabled = isGrayed || isLoading;

  return (
    <div className="relative group">
      <button
        onClick={togglePlay}
        disabled={isDisabled}
        className={`
          w-8 h-8 rounded-full flex items-center justify-center 
          transition-all duration-300 border border-white/10 backdrop-blur-md
          ${isGrayed ? "bg-gray-800 cursor-not-allowed opacity-70" : "bg-[#111827] hover:bg-gray-800 cursor-pointer shadow-[0_0_15px_rgba(233,30,99,0.3)] active:scale-95"}
          ${isPlaying ? "animate-[spin_3s_linear_infinite]" : ""}
        `}
        title={error || (!bgmUrl ? "No Music Configured" : isPlaying ? "Pause Music" : "Play Music")}
      >
        {/* Music Icon */}
        <svg
          viewBox="0 0 1024 1024"
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          className={`w-4 h-4 ${isGrayed ? "grayscale opacity-50" : ""}`}
        >
          <path d="M405.333333 704m-192 0a192 192 0 1 0 384 0 192 192 0 1 0-384 0Z" fill="#E91E63"></path>
          <path d="M512 128v576h85.333333V298.666667l234.666667 64v-149.333334z" fill="#E91E63"></path>
        </svg>

        {/* Error Line */}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-full h-0.5 bg-red-500 rotate-45 transform scale-75"></div>
          </div>
        )}
      </button>

      {/* Loading Spinner Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-8 h-8 border-2 border-t-transparent border-[#E91E63] rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
};
