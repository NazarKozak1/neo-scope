// src/components/Dashboard.js
import React, { useMemo } from "react";
import styles from "./Dashboard.module.css";

const BASE_EMBED_URL =
    "https://app.powerbi.com/reportEmbed?reportId=f0eb940f-57f6-4077-90c7-133846b96490&autoAuth=true&ctid=59ad6c90-a94c-434b-956d-850f1b1c8fc4&navContentPaneEnabled=false";

function pad(n) { return String(n).padStart(2, "0"); }

function formatDateTimeYMD(dateObj) {
    // Повертає YYYY-MM-DDT00:00:00 (без Z)
    return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T00:00:00`;
}

export default function PowerBIDashboard({ dateFilter }) {
    const src = useMemo(() => {
        if (!dateFilter?.from) {
            return BASE_EMBED_URL;
        }

        const fromStr = dateFilter.from;
        const toStr = dateFilter.to || dateFilter.from;

        const startDate = new Date(fromStr + "T00:00:00");
        const endDate = new Date(toStr + "T00:00:00");

        endDate.setDate(endDate.getDate() + 1);

        const startIso = formatDateTimeYMD(startDate);
        const endIso = formatDateTimeYMD(endDate);

        const filter = `Done/close_approach_date ge datetime'${startIso}' and Done/close_approach_date lt datetime'${endIso}'`;

        // Додаємо в URL, але URL-encode весь фільтр
        return BASE_EMBED_URL + "&filter=" + encodeURIComponent(filter);
    }, [dateFilter]);

    return (
        <div className={styles.dashboardContainer}>
            <h2 className={styles.title}>Analysis of asteroid orbits</h2>
            <iframe
                title="Power BI Dashboard"
                width="70%"
                height="812"
                src={src}
                frameBorder="0"
                allowFullScreen={true}
            />
        </div>
    );
}
