// hw2_server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Servim fișierele statice (Frontend-ul) din folderul public
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/dashboard/:city', async (req, res) => {
    const city = req.params.city;

    try {
        // SERVICIUL 1: Salvăm orașul căutat în API-ul nostru de la Tema 1
        // Chiar dacă e pe alt port, îl tratăm ca pe un API extern
        await fetch('http://localhost:3000/cities', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: city })
        }).catch(err => console.error("Atenție: Serverul HW1 nu este pornit."));

        // SERVICIUL 2: OpenWeatherMap API
        const weatherResponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.WEATHER_API_KEY}&units=metric`);
        if (!weatherResponse.ok) throw new Error("Weather API failed or city not found");
        const weatherData = await weatherResponse.json();

        // SERVICIUL 3: Unsplash API (pentru imagine)
        const imageResponse = await fetch(`https://api.unsplash.com/search/photos?query=${city}&client_id=${process.env.UNSPLASH_API_KEY}&per_page=1`);
        if (!imageResponse.ok) throw new Error("Image API failed");
        const imageData = await imageResponse.json();

        const imageUrl = imageData.results.length > 0 ? imageData.results[0].urls.regular : "https://via.placeholder.com/400x200?text=No+Image+Found";

        // Agregăm datele și le trimitem la Frontend
        const dashboardData = {
            city: weatherData.name,
            temperature: weatherData.main.temp,
            description: weatherData.weather[0].description,
            imageUrl: imageUrl
        };

        res.status(200).json(dashboardData);

    } catch (error) {
        console.error("Error generating dashboard:", error.message);
        // Tratarea erorilor conform cerințelor
        res.status(500).json({ error: "Nu am putut prelua datele. Verifică numele orașului și cheile API." });
    }
});

const PORT = process.env.PORT_HW2 || 8080;
app.listen(PORT, () => {
    console.log(`HW2 Server (Express) running on http://localhost:${PORT}`);
});