const http = require('http');

let users = [
    { id: 101, name: 'Martina Plantijn', profile: { role: 'admin' } },
    { id: 102, name: 'John Doe', profile: { role: 'user' } }
];

const server = http.createServer((req, res) => {
    // Set basic headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Content-Type', 'application/json');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Helper to extract user ID from url, e.g., /users/101
    const userIdMatch = req.url.match(/^\/users\/(\d+)$/);
    const id = userIdMatch ? parseInt(userIdMatch[1], 10) : null;

    // Routing
    if (req.url === '/users' && req.method === 'GET') {
        // GET /users (Retrieve all users)
        res.writeHead(200);
        res.end(JSON.stringify(users));
        
    } else if (req.url === '/users' && req.method === 'POST') {
        // POST /users (Create a new user)
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                
                // Syntactic & Semantic Validation (The Gatekeeper Rule)
                if (!data.name || typeof data.name !== 'string') {
                    res.writeHead(400); // 400 Bad Request
                    res.end(JSON.stringify({ error: 'Bad Request: Missing or invalid name field' }));
                    return;
                }
                
                const newUser = {
                    id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 101,
                    name: data.name,
                    profile: { role: data.role || 'user' }
                };
                
                users.push(newUser);
                res.writeHead(201); // 201 Created
                res.end(JSON.stringify(newUser));
            } catch (error) {
                res.writeHead(400); // 400 Bad Request
                res.end(JSON.stringify({ error: 'Bad Request: Malformed JSON' }));
            }
        });
        
    } else if (id && req.method === 'GET') {
        // GET /users/{id} (Retrieve a specific user)
        const user = users.find(u => u.id === id);
        if (user) {
            res.writeHead(200);
            res.end(JSON.stringify(user));
        } else {
            res.writeHead(404); // 404 Not Found
            res.end(JSON.stringify({ error: 'Not Found: User does not exist' }));
        }
        
    } else if (id && req.method === 'PUT') {
        // PUT /users/{id} (Update a specific user)
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const userIndex = users.findIndex(u => u.id === id);
                
                if (userIndex === -1) {
                    res.writeHead(404); // 404 Not Found
                    res.end(JSON.stringify({ error: 'Not Found: User does not exist' }));
                    return;
                }
                
                // Syntactic Validation
                if (!data.name || typeof data.name !== 'string') {
                    res.writeHead(400); // 400 Bad Request
                    res.end(JSON.stringify({ error: 'Bad Request: Missing or invalid name field' }));
                    return;
                }
                
                users[userIndex] = {
                    ...users[userIndex],
                    name: data.name,
                    profile: { role: data.role || users[userIndex].profile.role }
                };
                
                res.writeHead(200);
                res.end(JSON.stringify(users[userIndex]));
            } catch (error) {
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Bad Request: Malformed JSON' }));
            }
        });
        
    } else if (id && req.method === 'DELETE') {
        // DELETE /users/{id} (Remove a specific user)
        const userIndex = users.findIndex(u => u.id === id);
        if (userIndex !== -1) {
            users.splice(userIndex, 1);
            res.writeHead(204); // 204 No Content
            res.end();
        } else {
            res.writeHead(404); // 404 Not Found
            res.end(JSON.stringify({ error: 'Not Found: User does not exist' }));
        }
        
    } else {
        // Handle 404 for unknown routes
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not Found: Unknown Route' }));
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Test GET All: curl http://localhost:${PORT}/users`);
    console.log(`Test GET Single: curl http://localhost:${PORT}/users/101`);
});
