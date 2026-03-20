import { useState } from "react";
import API from "../api";
import MapPicker from "../components/MapPicker";

export default function Employee() {
  const [tree, setTree] = useState({});
  const [coords, setCoords] = useState(null);

  const addTree = async () => {
    await API.post("/trees", {
      ...tree,
      latitude: coords?.lat,
      longitude: coords?.lng,
      date_time: new Date(),
    });

    alert("Данные отправлены");
  };

  return (
    <div>
      <h2>Employee Panel</h2>

      <MapPicker setCoords={setCoords} />

      <select onChange={(e) => setTree({ ...tree, reason: e.target.value })}>
        <option>высохшее</option>
        <option>больное</option>
        <option>старое</option>
      </select>

      <select
        onChange={(e) => setTree({ ...tree, suitability: e.target.value })}
      >
        <option>непригодное</option>
        <option>дровяная</option>
        <option>деловая</option>
      </select>

      <button onClick={addTree}>Отправить</button>
    </div>
  );
}
