/*import { useLocation } from "react-router-dom";

function RecipeDetails() {
  const { state } = useLocation();

  return (
    <div style={{ padding: "20px" }}>
      <h1>{state.title}</h1>

      <img
        src={state.image}
        alt={state.title}
        width="300"
      />

      <h3>Instructions</h3>

      <p>{state.strInstructions}</p>
    </div>
  );
}

export default RecipeDetails;*/
import { useLocation } from "react-router-dom";

function RecipeDetails() {
  const { state } = useLocation();

  if (!state) {
    return <h2>No Recipe Found</h2>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1>{state.title}</h1>

      <img
        src={state.image}
        alt={state.title}
        width="300"
      />

      <h3>Instructions</h3>

      <ul>
        {state.instructions.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ul>
    </div>
  );
}

export default RecipeDetails;