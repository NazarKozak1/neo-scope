# Neo-Scope

Neo-Scope is a web application that visualizes near-Earth asteroids.  
The user selects a date, and the app shows all asteroids that approached Earth on that day — first through a Power BI dashboard, and then on a 3D globe built with Three.js.
Data was collected via NASA API

## Project Structure
- frontend/ → React app (UI and 3D visualization)
- backend/ → Django REST API
- preparing data/ → Python script for fetching and preparing data from NASA

## Tech Stack
- Frontend: React, Three.js  
- Backend: Django, Django REST Framework  
- Database: SQLite  
- Data preparation: API requests, Pandas 
- Visualization: Power BI


