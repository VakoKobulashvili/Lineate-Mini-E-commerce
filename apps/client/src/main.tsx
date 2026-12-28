import { createRoot } from "react-dom/client";
import CatalogPage from "#/app/catalog/catalog-page";
import "#/global.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(<CatalogPage />);
