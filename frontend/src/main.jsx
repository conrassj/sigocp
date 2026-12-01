import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

// Punto de entrada: monta la aplicación en <div id="root"> (index.html).
// En desarrollo se reutiliza la raíz entre recargas en caliente de Vite.
const root =
  import.meta.hot?.data.root ?? createRoot(document.getElementById("root"));
if (import.meta.hot) import.meta.hot.data.root = root;

root.render(<App />);
