import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Hero from "../components/Hero";
import Services from "../components/Services";

function Home() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  useEffect(() => {
    if (role === "ADMIN") {
      navigate("/admin");
    } else if (role === "STAFF") {
      navigate("/staff");
    }
  }, [role, navigate]);

  return (
    <>
      <Hero />
      <Services />
    </>
  );
}

export default Home;
