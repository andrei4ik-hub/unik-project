import { useEffect, useState } from "react";
import API from "../api";

export default function Manager() {
  const [users, setUsers] = useState([]);
  const [duty, setDuty] = useState({});

  useEffect(() => {
    API.get("/auth/pending").then((res) => setUsers(res.data));
  }, []);

  const approve = async (id) => {
    await API.post(`/auth/approve/${id}`);
    setUsers(users.filter((u) => u.id !== id));
  };

  const createDuty = async () => {
    await API.post("/duties", duty);
    alert("Дежурство создано (и добавлено в Google Calendar)");
  };

  return (
    <div>
      <h2>Manager Panel</h2>

      <h3>Pending users</h3>
      {users.map((u) => (
        <div key={u.id}>
          {u.email}
          <button onClick={() => approve(u.id)}>Approve</button>
        </div>
      ))}

      <h3>Create Duty</h3>
      <input
        placeholder="userId"
        onChange={(e) => setDuty({ ...duty, UserId: e.target.value })}
      />
      <input
        type="date"
        onChange={(e) => setDuty({ ...duty, date: e.target.value })}
      />
      <input
        placeholder="start (08:00)"
        onChange={(e) => setDuty({ ...duty, start_time: e.target.value })}
      />
      <input
        placeholder="end (12:00)"
        onChange={(e) => setDuty({ ...duty, end_time: e.target.value })}
      />
      <button onClick={createDuty}>Create</button>

      <br />
      <br />
      <a href="/report">Отчёт</a>
    </div>
  );
}
