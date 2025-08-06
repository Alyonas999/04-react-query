import styles from "./App.module.css";
import { useState } from "react";
import SearchBar from "../SearchBar/SearchBar";
import toast, { Toaster } from "react-hot-toast";
import type { Movie } from "../../types/movie";
import { fetchMovies } from "../../services/movieService";
import Loader from "../Loader/Loader";
import MovieGrid from "../MovieGrid/MovieGrid";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";
import Pagination from "../Pagination/Pagination";
import { useQuery } from "@tanstack/react-query";

export default function App() {
  const [searchQuery, setSearchQuery] = useState("popular");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError, isSuccess, isFetching } = useQuery({
    queryKey: ["movies", searchQuery, currentPage],
    queryFn: () => fetchMovies(searchQuery, currentPage),
    enabled: !!searchQuery, // не викликає запит, якщо пошуковий рядок порожній
    placeholderData: (prevData) => prevData, // для безшовної пагінації
    staleTime: 1000 * 60 * 5, // 5 хвилин кешування
  });

  const handleSearch = (query: string) => {
    if (!query.trim()) {
      toast.error("Enter a valid search query.");
      return;
    }
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handlePageChange = ({ selected }: { selected: number }) => {
    const nextPage = selected + 1;
    setCurrentPage(nextPage);
  };

  const handleSelect = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleCloseModal = () => {
    setSelectedMovie(null);
  };

  return (
    <div className={styles.app}>
      <Toaster position="top-center" />
      <SearchBar onSubmit={handleSearch} />

      {isLoading || isFetching ? <Loader /> : null}
      {isError ? <ErrorMessage /> : null}

      {isSuccess && data && (
        <>
          {data.total_pages > 1 && (
            <Pagination
              pageCount={data.total_pages}
              currentPage={currentPage}
              onPageChange={handlePageChange}
            />
          )}
          <MovieGrid movies={data.results} onSelect={handleSelect} />
        </>
      )}

      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={handleCloseModal} />
      )}
    </div>
  );
}