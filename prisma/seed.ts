import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const KINOCHECK_BASE = 'https://api.kinocheck.com';
const TMDB_BASE = 'https://api.themoviedb.org/3';

const kinocheckHeaders = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
  'X-Api-Key': process.env.KINOCHECK_API as string,
  'X-Api-Host': 'api.kinocheck.com',
};

const tmdbHeaders = {
  Accept: 'application/json',
  Authorization: `Bearer ${process.env.TMDB_API_READ_ACCESS_TOKEN}`,
};

interface TrailerEntry {
  youtube_video_id: string;
  resource?: {
    type: string;
    tmdb_id: number | null;
  };
}

interface TmdbMovie {
  id: number;
  overview: string;
  runtime: number | null;
  genres: { id: number; name: string }[];
  poster_path: string | null;
  backdrop_path: string | null;
}

async function fetchTrendingTmdbIds(pages: number): Promise<number[]> {
  const ids = new Set<number>();

  for (let page = 1; page <= pages; page++) {
    const res = await fetch(
      `${KINOCHECK_BASE}/trailers/trending?language=en&categories=Trailer&limit=50&page=${page}`,
      { headers: kinocheckHeaders }
    );
    if (!res.ok) continue;

    const data = await res.json();
    const entries: TrailerEntry[] = Array.isArray(data) ? data : Object.values(data);

    for (const entry of entries) {
      if (entry?.resource?.type === 'movie' && entry.resource.tmdb_id) {
        ids.add(entry.resource.tmdb_id);
      }
    }
  }

  return Array.from(ids);
}

async function fetchTmdbMovie(tmdbId: number): Promise<TmdbMovie | null> {
  const res = await fetch(`${TMDB_BASE}/movie/${tmdbId}?language=en-US`, { headers: tmdbHeaders });
  if (!res.ok) return null;
  return res.json();
}

async function fetchKinocheckTrailer(tmdbId: number): Promise<string | null> {
  const res = await fetch(
    `${KINOCHECK_BASE}/movies?tmdb_id=${tmdbId}&language=en&categories=Trailer`,
    { headers: kinocheckHeaders }
  );
  if (!res.ok) return null;

  const data = await res.json();
  return data?.trailer?.youtube_video_id ?? null;
}

function formatDuration(minutes: number | null): string {
  if (!minutes) return 'N/A';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

async function main() {
  console.log('Fetching trending movies from KinoCheck...');
  const tmdbIds = await fetchTrendingTmdbIds(3);
  console.log(`Found ${tmdbIds.length} candidate movies.`);

  let seeded = 0;

  for (const tmdbId of tmdbIds) {
    try {
      const [tmdbMovie, youtubeVideoId] = await Promise.all([
        fetchTmdbMovie(tmdbId),
        fetchKinocheckTrailer(tmdbId),
      ]);

      if (!tmdbMovie || !youtubeVideoId) {
        console.log(`Skipping tmdb_id ${tmdbId}: missing TMDB data or trailer.`);
        continue;
      }

      const title = (tmdbMovie as any).title ?? (tmdbMovie as any).original_title;
      if (!title) continue;

      const movieData = {
        title,
        description: tmdbMovie.overview || 'No description available.',
        videoUrl: `https://www.youtube.com/embed/${youtubeVideoId}`,
        thumbnailUrl: tmdbMovie.poster_path
          ? `https://image.tmdb.org/t/p/w500${tmdbMovie.poster_path}`
          : '',
        backdropUrl: tmdbMovie.backdrop_path
          ? `https://image.tmdb.org/t/p/w780${tmdbMovie.backdrop_path}`
          : null,
        genre: tmdbMovie.genres.map((g) => g.name).join(', ') || 'Unknown',
        duration: formatDuration(tmdbMovie.runtime),
      };

      await prisma.movie.upsert({
        where: { videoUrl: movieData.videoUrl },
        update: movieData,
        create: movieData,
      });

      seeded++;
      console.log(`Seeded: ${title}`);
    } catch (err) {
      console.error(`Failed tmdb_id ${tmdbId}:`, err);
    }
  }

  console.log(`Done. Seeded ${seeded} movies.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
