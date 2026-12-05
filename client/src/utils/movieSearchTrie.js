const DEFAULT_TOP_K = 6;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeQuery(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function firstFinite(...values) {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number.parseFloat(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return null;
}

export function getMovieRating(movie) {
  const direct = firstFinite(
    movie?.rating,
    movie?.vote_average,
    movie?.rating_score
  );

  if (direct !== null) return clamp(direct, 0, 10);

  const seed = String(movie?.id ?? movie?.title ?? "");
  return 6.8 + (hashString(seed) % 28) / 10;
}

function getMoviePopularity(movie) {
  const direct = firstFinite(
    movie?.popularity,
    movie?.tickets_sold,
    movie?.ticketsSold,
    movie?.popularity_score
  );

  if (direct !== null) return Math.max(0, direct);

  const seed = String(movie?.id ?? movie?.title ?? "");
  return hashString(seed) % 1000;
}

function normalizePopularity(popularity, maxPopularity) {
  if (!(maxPopularity > 0)) return 0;
  return clamp((popularity / maxPopularity) * 10, 0, 10);
}

function getMovieId(movie) {
  return String(movie?.id ?? movie?.title ?? "");
}

function compareMovies(movieA, movieB, metaById) {
  const metaA = metaById.get(getMovieId(movieA));
  const metaB = metaById.get(getMovieId(movieB));

  if (!metaA || !metaB) return 0;

  if (metaA.isFullTitleStart !== metaB.isFullTitleStart) {
    return metaA.isFullTitleStart ? -1 : 1;
  }

  if (metaB.score !== metaA.score) return metaB.score - metaA.score;
  if (metaB.popularity !== metaA.popularity) {
    return metaB.popularity - metaA.popularity;
  }

  return (
    metaA.titleKey.localeCompare(metaB.titleKey) ||
    metaA.movieId.localeCompare(metaB.movieId)
  );
}

export class TrieNode {
  constructor() {
    this.children = new Map();
    this.topMovies = [];
    this.metaById = new Map();
  }
}

export class MovieSearchTrie {
  constructor(movies = [], { topK = DEFAULT_TOP_K } = {}) {
    this.topK = Math.max(1, Math.floor(topK));
    this.root = new TrieNode();
    this.maxPopularity = 0;

    if (Array.isArray(movies)) {
      for (const movie of movies) {
        this.maxPopularity = Math.max(
          this.maxPopularity,
          getMoviePopularity(movie)
        );
      }

      for (const movie of movies) {
        this.insert(movie);
      }
    }
  }

  insert(movie) {
    if (!movie || typeof movie.title !== "string") return this;

    const title = normalizeQuery(movie.title);
    if (!title) return this;

    const movieId = getMovieId(movie);
    const rating = getMovieRating(movie);
    const popularity = getMoviePopularity(movie);
    const score =
      rating * 0.6 + normalizePopularity(popularity, this.maxPopularity) * 0.4;

    const meta = {
      movieId,
      score,
      popularity,
      titleKey: title,
      isFullTitleStart: false,
    };

    this.#insertPath(title, movie, meta, true);

    const seenWords = new Set();
    for (const word of title.split(/\s+/)) {
      if (!word || seenWords.has(word)) continue;
      seenWords.add(word);
      this.#insertPath(word, movie, meta, false);
    }

    return this;
  }

  search(query) {
    const normalized = normalizeQuery(query);
    if (!normalized) return [];

    let node = this.root;
    for (const character of normalized) {
      node = node.children.get(character);
      if (!node) return [];
    }

    return node.topMovies;
  }

  #insertPath(text, movie, meta, isFullTitleStart) {
    let node = this.root;

    for (const character of text) {
      let child = node.children.get(character);
      if (!child) {
        child = new TrieNode();
        node.children.set(character, child);
      }

      node = child;
      this.#upsert(node, movie, meta, isFullTitleStart);
    }
  }

  #upsert(node, movie, meta, isFullTitleStart) {
    const movieId = meta.movieId;
    const existing = node.metaById.get(movieId);

    if (existing) {
      if (isFullTitleStart && !existing.isFullTitleStart) {
        existing.isFullTitleStart = true;
        node.topMovies.sort((movieA, movieB) =>
          compareMovies(movieA, movieB, node.metaById)
        );
      }
      return;
    }

    node.metaById.set(movieId, { ...meta, isFullTitleStart });
    node.topMovies.push(movie);
    node.topMovies.sort((movieA, movieB) =>
      compareMovies(movieA, movieB, node.metaById)
    );

    if (node.topMovies.length > this.topK) {
      const removed = node.topMovies.pop();
      node.metaById.delete(getMovieId(removed));
    }
  }
}

export default MovieSearchTrie;
