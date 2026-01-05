import { useEffect, useState } from "react";

const FullPageLoader = ({ isLoading }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isLoading) return;

    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 1 + 1; // smooth fake progress
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isLoading]);

  // When API finishes
  useEffect(() => {
    if (!isLoading && progress >= 90) {
      setProgress(100);
    }
  }, [isLoading, progress]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md">
      <div className="flex flex-col items-center gap-6">
        
        {/* Circular Loader */}
        <div className="relative w-32 h-32 sm:w-40 sm:h-40">
          <div className="absolute inset-0 rounded-full border-4 border-white/20"></div>

          <div
            className="absolute inset-0 rounded-full border-4 border-t-indigo-500 border-r-purple-500 animate-spin"
            style={{ animationDuration: "1.2s" }}
          ></div>

          {/* Percentage */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl sm:text-4xl font-bold text-white">
              {Math.floor(progress)}%
            </span>
          </div>
        </div>

        {/* Text */}
        <p className="text-white/80 text-sm sm:text-base animate-pulse">
          Loading, please wait...
        </p>
      </div>
    </div>
  );
};

export default FullPageLoader;
