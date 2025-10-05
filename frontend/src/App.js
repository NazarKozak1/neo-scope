// src/App.js
import { useState, useEffect } from "react";
import React from "react";
import Globe from "./components/Globe";
import DateForm from "./components/DateForm";
import Dashboard from "./components/Dashboard";
import styles from "./App.module.css";

function App() {
    const [dateFilter, setDateFilter] = useState(null);
    const [asteroids, setAsteroids] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!dateFilter) return;

        const fetchAsteroids = async () => {
            const { from, to } = dateFilter;
            const url = `http://127.0.0.1:8000/api/asteroids-by-date/?start_date=${encodeURIComponent(
                from
            )}&end_date=${encodeURIComponent(to || from)}`;

            console.log("Fetching asteroids from URL:", url);
            setLoading(true);
            try {
                const response = await fetch(url);
                if (!response.ok) throw new Error("Network response not ok");
                const data = await response.json();
                console.log("Asteroids data:", data);
                setAsteroids(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error fetching asteroids:", err);
                setAsteroids([]);
            } finally {
                setLoading(false);
            }
        };

        fetchAsteroids();
    }, [dateFilter]);

    return (
        <div className={styles.app}>
            <div className={styles.header}>
                <h1 className={styles.title}>NEO Scope</h1>
                <DateForm onSubmit={setDateFilter} />
            </div>

            <Dashboard dateFilter={dateFilter} />

            <div className={styles.sceneContainer}>
                <Globe asteroids={asteroids} date={dateFilter?.from} loading={loading} />
            </div>
        </div>
    );
}

export default App;
