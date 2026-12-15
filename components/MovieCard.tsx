import React from "react";
import { BsChevronDown, BsFillPlayFill } from "react-icons/bs";
import FavoriteButton from "./FavoriteButton";
import { useRouter } from "next/router";
import useInfoModal from "@/hooks/useInfoModal";

interface MovieCardProps {
  data: Record<string, any>;
  fixedHeight?: boolean;
}

const MovieCard: React.FC<MovieCardProps> = ({ data, fixedHeight = false }) => {
  const router = useRouter();
  const { openModal } = useInfoModal();

  return (
    <div className={`cursor-pointer group bg-zinc-900 relative w-full ${fixedHeight ? 'h-[12vw]' : 'aspect-video'}`}>
      <img
      onClick={() => router.push(`/watch/${data?.id}`)}
        className="object-cover transition duration shadow-xl rounded-md group-hover:opacity-90 sm:group-hover:opacity-0 delay-300 w-full h-full"
        src={data.thumbnailUrl}
        alt={data.title}
      />
      <p className="absolute bottom-1 left-2 right-2 text-white text-[11px] md:text-sm font-semibold truncate drop-shadow-lg sm:group-hover:opacity-0 transition">
        {data.title}
      </p>
      <div className="
        opacity-0
        absolute
        top-0
        left-0
        right-0
        origin-center
        transition
        duration-200
        z-10
        invisible
        sm:visible
        scale-0
        group-hover:scale-110
        group-hover:-translate-y-[3vw]
        group-hover:opacity-100
      ">
        <img className="cursor-pointer object-cover transiton duration shadow-xl rounded-t-md w-full aspect-video" src={data.backdropUrl || data.thumbnailUrl} alt={data.title} />
        <div className="
            z-10
            bg-zinc-800
            p-2
            lg:p-4
            w-full
            transition
            shadow-md
            rounded-b-md
        ">
            <div className="flex flex-row items-center gap-3">
                <div className="cursor-pointer w-6 h-6 lg:w-10 lg:h-10 bg-white rounded-full flex justify-center items-center transition hover:bg-neutral-300" onClick={() => router.push(`/watch/${data?.id}`)}>
                    <BsFillPlayFill size={30} />
                </div>
                <FavoriteButton movieId={data?.id} />
                <div onClick={() => openModal(data?.id)} className="cursor-pointer ml-auto group/item w-6 h-6 lg:w-10 lg:h-10 border-white border-2 rounded-full flex justify-center items-center transition hover:border-neutral-300">
                    <BsChevronDown className="text-white group-hover/item:text-neutral-300 w-4" />
                </div>
            </div>

            <p className="text-white font-semibold mt-2 truncate">
                {data.title}
            </p>

            <p className="text-green-400 font-semibold mt-2">
                New
            </p>

            <div className="flex flex-row mt-4 gap-2 items-center">
                <p className="text-white text-[10px] lg:text-sm">{data.duration}</p>
            </div>
            <div className="flex flex-row mt-4 gap-2 items-center">
                <p className="text-white text-[10px] lg:text-sm">{data.genre}</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
