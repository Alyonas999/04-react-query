import styles from "./App.module.css";
import { useState, useEffect } from "react";
import SearchBar from "../SearchBar/SearchBar";
import toast, { Toaster } from "react-hot-toast";
import type { Movie } from "../../types/movie";
import { fetchMovies } from "../../services/movieService";
import Loader from "../Loader/Loader";
import MovieGrid from "../MovieGrid/MovieGrid";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";
import Pagination from "../Pagination/Pagination";

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const handleSearch = async (query: string, page = 1) => {
    setMovies([]);
    setError(false);
    setIsLoading(true);
    setSearchQuery(query);
    setCurrentPage(page);

    try {
      const { results, total_pages } = await fetchMovies(query, page);

      if (results.length === 0) {
        toast("No movies found for your request.");
        return;
      }

      setMovies(results);
      setTotalPages(total_pages);
    } catch (err) {
      setError(true);
      toast.error("Something went wrong. Try again later.");
    } finally {
      await delay(1000);
      setIsLoading(false);
    }
  };

  const handlePageChange = ({ selected }: { selected: number }) => {
    const nextPage = selected + 1;
    handleSearch(searchQuery, nextPage);
  };

  useEffect(() => {
    handleSearch("popular");
  }, []);

  const handleSelect = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleCloseModal = () => {
    setSelectedMovie(null);
  };

  return (
    <div className={styles.app}>
      <Toaster position="top-center" />
      <SearchBar onSubmit={(query) => handleSearch(query)} />

      {isLoading && <Loader />}
      {error && <ErrorMessage />}

      {!isLoading && !error && (
        <>{totalPages > 1 && (
            <Pagination
              pageCount={totalPages}
              currentPage={currentPage}
              onPageChange={handlePageChange}
            />
          )}
          <MovieGrid movies={movies} onSelect={handleSelect} />
          
        </>
      )}

      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={handleCloseModal} />
      )}
    </div>
  );
}