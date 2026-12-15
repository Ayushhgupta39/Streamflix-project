import axios from 'axios';
import React, { useCallback, useMemo, useState } from 'react';
import { AiOutlineCheck, AiOutlinePlus } from "react-icons/ai";
import { ImSpinner2 } from "react-icons/im";

import useCurrentUser from '@/hooks/useCurrentUser';
import useFavorites from '@/hooks/useFavorites';

interface FavoriteButtonProps {
  movieId: string
}

const FavoriteButton: React.FC<FavoriteButtonProps> = ({ movieId }) => {
  const { mutate: mutateFavorites } = useFavorites();

  const { data: currentUser, mutate } = useCurrentUser();

  const [isUpdating, setIsUpdating] = useState(false);

  const isFavorite = useMemo(() => {
    const list = currentUser?.favoriteIds || [];

    return list.includes(movieId);
  }, [currentUser, movieId]);

  const toggleFavorites = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isUpdating) return;

    setIsUpdating(true);

    try {
      let response;

      if (isFavorite) {
        response = await axios.delete('/api/favorite', { data: { movieId } });
      } else {
        response = await axios.post('/api/favorite', { movieId });
      }

      const updatedFavoriteIds = response?.data?.favoriteIds;

      mutate({
        ...currentUser,
        favoriteIds: updatedFavoriteIds,
      });
      mutateFavorites();
    } finally {
      setIsUpdating(false);
    }
  }, [movieId, isFavorite, isUpdating, currentUser, mutate, mutateFavorites]);

  const Icon = isFavorite ? AiOutlineCheck : AiOutlinePlus;

  return (
    <div onClick={toggleFavorites} className="cursor-pointer group/item w-6 h-6 lg:w-10 lg:h-10 border-white border-2 rounded-full flex justify-center items-center transition hover:border-neutral-300">
      {isUpdating ? (
        <ImSpinner2 className="text-white w-4 lg:w-5 animate-spin" />
      ) : (
        <Icon className="text-white group-hover/item:text-neutral-300 w-4 lg:w-6" />
      )}
    </div>
  )
}

export default FavoriteButton;