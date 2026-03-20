import { useState } from "react";
import API from "../api";

export default function Report() {
  const [data, setData] = useState({});
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const load = async () => {
    const res = await API.get(`/report?start=${start}&end=${end}`);
    setData(res.data);
  };

  return (
    <div>
      <h2>Report</h2>

      <input type="date" onChange={(e) => setStart(e.target.value)} />
      <input type="date" onChange={(e) => setEnd(e.target.value)} />

      <button onClick={load}>Сформировать</button>

      {Object.keys(data).map((date) => (
        <div key={date}>
          <h3>{date}</h3>
          {Object.entries(data[date]).map(([slot, val]) => (
            <div key={slot}>
              {slot} → всего: {val.total}, дровяная: {val.wood}, деловая:{" "}
              {val.business}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
