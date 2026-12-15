import useInfoModal from "@/hooks/useInfoModal";
import useMovie from "@/hooks/useMovie";
import React, { useState, useCallback, useEffect } from "react";
import { AiOutlineClose } from "react-icons/ai";
import PlayButton from "./PlayButton";
import FavoriteButton from "./FavoriteButton";
import Loader from "./Loader";

interface InfoModalProps {
  visible?: boolean;
  onClose: any;
}

const InfoModal: React.FC<InfoModalProps> = ({ visible, onClose }) => {
  const [isVisible, setIsVisible] = useState(!!visible);

  const { movieId } = useInfoModal();
  const { data, isLoading } = useMovie(movieId);

  useEffect(() => {
    setIsVisible(!!visible);
  }, [visible]);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300);
  }, [onClose]);

  if (!visible) {
    return null;
  }

  return (
    <div
      className="
            z-50
            transition
            duration-300
            bg-black
            bg-opacity-80
            flex
            justify-center
            items-center
            overflow-x-hidden
            overflow-y-auto
            fixed
            inset-0
        "
    >
      <div className="relative w-[90vw] sm:w-[70vw] md:w-[60vw] mx-auto max-w-3xl rounded-md overflow-hidden">
        <div
          className={`${
            isVisible ? "scale-100" : "scale-0"
          } trasform duration-300 flex-auto bg-zinc-900 drop-shadow-md`}
        >
          <div className="relative h-96">
            {isLoading || !data?.videoUrl ? (
              <Loader />
            ) : (
              <iframe
                className="w-full brightness-[60%] object-cover h-full pointer-events-none"
                src={`${data.videoUrl}?autoplay=1&mute=1&loop=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&playlist=${data.videoUrl.split('/').pop()}`}
                allow="autoplay; encrypted-media"
                frameBorder="0"
              ></iframe>
            )}
            <div
              className="cursor-pointer absolute top-3 right-3 h-10 w-10 rounded-full bg-black bg-opacity-70 flex items-center justify-center"
              onClick={handleClose}
            >
              <AiOutlineClose className="text-white" size={20} />
            </div>

            <div className="absolute bottom-[10%] left-10 right-10">
              <p className="text-white text-3xl md:text-4xl lg:text-5xl font-bold drop-shadow-xl truncate">
                {data?.title}
              </p>
              <div className="flex flex-row gap-4 items-center mt-4">
                <PlayButton movieId={data?.id} />
                <FavoriteButton movieId={data?.id} />
              </div>
            </div>
          </div>

            <div className="px-12 py-8">
                <p className="text-green-400 font-semibold text-lg">
                    New
                </p>
                {data?.duration && data.duration !== 'N/A' && (
                  <p className="text-white text-lg">
                      {data.duration}
                  </p>
                )}
                <p className="text-white text-lg">
                    {data?.genre}
                </p>
                <p className="text-white text-lg">
                    {data?.description}
                </p>
            </div>

        </div>
      </div>
    </div>
  );
};

export default InfoModal;
