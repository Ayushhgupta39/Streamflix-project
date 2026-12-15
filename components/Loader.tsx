import React from "react";

interface LoaderProps {
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({ className = "" }) => {
  return (
    <div className={`w-full h-full flex items-center justify-center bg-zinc-900 ${className}`}>
      <div className="h-10 w-10 rounded-full border-4 border-zinc-600 border-t-white animate-spin" />
    </div>
  );
};

export default Loader;
