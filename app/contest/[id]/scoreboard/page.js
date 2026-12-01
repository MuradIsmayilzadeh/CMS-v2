"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, contestStatus, fmtDate } from "../../../lib/api";

const medal = { 1: "🥇", 2: "🥈", 3: "🥉" };

function Cell({ p }) {
  if (!p.attempts) return <td className="sb-cell muted">·</td>;
  if (p.best == null) return <td className="sb-cell pending" title={`${p.attempts} submission(s), awaiting grading`}>?<small>{p.attempts}</small></td>;
  const cls = p.best === 100 ? "full" : p.best > 0 ? "partial" : "zero";
  return <td className={`sb-cell ${cls}`} title={`${p.attempts} submission(s)${p.pending ? `, ${p.pending} pending` : ""}`}>{p.best}<small>{p.attempts}</small></td>;
}

export default function Scoreboard({ params }) {
  const { id } = params;
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () => api(`/api/contest/${id}/scoreboard`).then(setData).catch((e) => setError(e.message));
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [id]);

  if (error) return <main className="container page"><p className="alert">{error}</p><Link href="/" className="btn">← Contests</Link></main>;
  if (!data) return <main className="container page"><div className="card skeleton" /></main>;

  const { contest, rows } = data;
  const status = contestStatus(contest);

  return (
    <main className="container page">
      <Link href="/" className="muted">← Contests</Link>
      <div className="section-head" style={{ marginTop: 14 }}>
        <div>
          <span className={`pill ${status.key}`}>{status.label}</span>
          <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", margin: "10px 0 4px" }}>🏆 {contest.name}</h1>
          <span className="muted">{fmtDate(contest.startTime)} — {fmtDate(contest.endTime)} · refreshes every 15 s</span>
        </div>
        {status.key === "live" && <Link href={`/contest/${id}`} className="btn btn-primary">Enter contest</Link>}
      </div>

      {rows.length === 0 ? (
        <div className="card empty">No participants yet.</div>
      ) : (
        <div className="card table-scroll">
          <table className="table scoreboard">
            <thead>
              <tr>
                <th>#</th><th>Participant</th>
                {contest.questions.map((q) => <th key={q.questionId} className="center" title={q.name}><span className="qid">{q.questionId}</span></th>)}
                <th className="center">Solved</th><th className="right">Score</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.username} className={r.rank <= 3 && r.total > 0 ? `top top-${r.rank}` : ""}>
                  <td className="mono">{r.total > 0 && medal[r.rank] ? medal[r.rank] : r.rank}</td>
                  <td><strong>{r.username}</strong></td>
                  {contest.questions.map((q) => <Cell key={q.questionId} p={r.perQuestion[q.questionId]} />)}
                  <td className="center mono">{r.solved}</td>
                  <td className="right mono total">{r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted legend">Each cell shows the best score (0–100) and the number of submissions. <b>?</b> = submitted, awaiting grading.</p>
        </div>
      )}
    </main>
  );
}
