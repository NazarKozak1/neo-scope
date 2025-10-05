// src/components/DateForm.js
import { useState } from "react";
import styles from "./DateForm.module.css";

export default function DateForm({ onSubmit }) {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ from: startDate, to: endDate });
    };

    return (
        <div className={styles.wrapper}>
            <form onSubmit={handleSubmit} className={styles.form}>
                <h2 className={styles.title}>Choose date range</h2>

                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={styles.input}
                />

                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={styles.input}
                />

                <button type="submit" className={styles.button}>
                    Apply
                </button>
            </form>
        </div>
    );
}
