import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ToastContainer } from "react-toastify";
import AOS from "aos";
import "react-toastify/dist/ReactToastify.css";
import "aos/dist/aos.css";
import "./index.css";
import App from "./App.jsx";

function Root() {
  useEffect(() => {
    AOS.init({
      duration: 550,
      easing: "ease-out-cubic",
      once: true,
      offset: 40,
      mirror: false,
    });
  }, []);

  return (
    <StrictMode>
      <App />
      <ToastContainer
        position="top-right"
        autoClose={2800}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
        toastClassName="cv-toast"
      />
    </StrictMode>
  );
}

createRoot(document.getElementById("root")).render(<Root />);
