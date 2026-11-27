import LibraryGrid from '../components/LibraryGrid.jsx';

export default function Watchlist() {
  return <LibraryGrid endpoint="/library/watchlist" title="My watchlist" emptyText="Save a movie with the bookmark icon and it will wait for you here." />;
}