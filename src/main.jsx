import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import SolarSystem from "../solar-orbits.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SolarSystem />
  </StrictMode>
);
