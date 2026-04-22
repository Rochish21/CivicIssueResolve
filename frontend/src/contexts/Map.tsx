import { useParams, useNavigate } from "react-router-dom";

export default function MapPage() {
  const { lat, long } = useParams();
  const navigate = useNavigate();

  const src = `https://www.google.com/maps?q=${lat},${long}&z=15&output=embed`;

  return (
    <div style={{ width: "100%", height: "100vh" }}>
      <iframe
        title="Google Map"
        src={src}
        width="100%"
        height="90%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      ></iframe>
    </div>
  );
}
