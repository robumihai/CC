// hw1_server.js
const http = require('http');

let cities = [
    { id: 1, name: "Iasi" }
];

const server = http.createServer((req, res) => {
    // Setam headerele pentru a permite comunicarea
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    // Extragem ID-ul din URL (daca exista) - ex: /cities/1
    const urlParts = req.url.split('/');
    const id = urlParts[2] ? parseInt(urlParts[2]) : null;

    if (req.url === '/cities' && req.method === 'GET') {
        res.writeHead(200);
        res.end(JSON.stringify(cities));
    } 
    else if (req.url === '/cities' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            const data = JSON.parse(body);
            const newCity = { id: Date.now(), name: data.name };
            cities.push(newCity);
            res.writeHead(201);
            res.end(JSON.stringify({ message: "City added", city: newCity }));
        });
    } 
    else if (req.url.startsWith('/cities/') && req.method === 'PUT') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            const data = JSON.parse(body);
            const index = cities.findIndex(c => c.id === id);
            if (index !== -1) {
                cities[index].name = data.name;
                res.writeHead(200);
                res.end(JSON.stringify({ message: "City updated", city: cities[index] }));
            } else {
                res.writeHead(404);
                res.end(JSON.stringify({ message: "City not found" }));
            }
        });
    } 
    else if (req.url.startsWith('/cities/') && req.method === 'DELETE') {
        const index = cities.findIndex(c => c.id === id);
        if (index !== -1) {
            cities.splice(index, 1);
            res.writeHead(200);
            res.end(JSON.stringify({ message: "City deleted" }));
        } else {
            res.writeHead(404);
            res.end(JSON.stringify({ message: "City not found" }));
        }
    } 
    else {
        res.writeHead(404);
        res.end(JSON.stringify({ message: "Route not found" }));
    }
});

server.listen(3000, () => {
    console.log('HW1 Server (No Framework) running on http://localhost:3000');
});