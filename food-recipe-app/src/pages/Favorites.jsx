import { useState } from "react";

function Favorites() {
  const [favorites, setFavorites] = useState(
    JSON.parse(localStorage.getItem("favorites")) || []
  );

  const removeFavorite = (id) => {
    const updatedFavorites = favorites.filter(
      (recipe) => recipe.id !== id
    );

    setFavorites(updatedFavorites);

    localStorage.setItem(
      "favorites",
      JSON.stringify(updatedFavorites)
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>My Favorite Recipes ❤️</h1>

      {favorites.length === 0 ? (
        <p>No favorites added yet.</p>
      ) : (
        favorites.map((recipe) => (
          <div key={recipe.id}>
            <h2>{recipe.title}</h2>

            <img
              src={recipe.image}
              alt={recipe.title}
              width="200"
            />

            <br />

            <button
              onClick={() =>
                removeFavorite(recipe.id)
              }
            >
              Remove ❌
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default Favorites;