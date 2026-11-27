import LibraryGrid from '../components/LibraryGrid.jsx';

export default function Favorites() {
  return <LibraryGrid endpoint="/library/favorites" title="Favourite movies" emptyText="Tap the heart on any title to add it to your favourites." />;
}
