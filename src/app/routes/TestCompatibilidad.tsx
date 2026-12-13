import { useNavigate } from "react-router";
import { useApp } from "@/app/AppContext";
import AdopterPsychometricWizard from "@/components/AdopterPsychometricWizard";

export default function TestCompatibilidad() {
  const { city, setCity, setProfile } = useApp();
  const navigate = useNavigate();
  return (
    <AdopterPsychometricWizard
      initialCity={city}
      onCompleted={(profile) => {
        setProfile(profile);
        setCity(profile.city);
        navigate("/catalogo");
      }}
    />
  );
}
