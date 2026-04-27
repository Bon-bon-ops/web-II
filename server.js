const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {

    // GET all contacts
if (req.method === 'GET' && req.url.startsWith('/contacts')) {

    const urlParts = req.url.split('?');
    const query = new URLSearchParams(urlParts[1]);
    const id = query.get('id');

    fs.readFile('contacts.json', (err, data) => {
        if (err) {
            res.writeHead(500);
            return res.end("Error reading file");
        }

        const contacts = JSON.parse(data);

        // If ID is provided → return one contact
        if (id) {
            const contact = contacts.find(c => c.id == id);

            if (!contact) {
                res.writeHead(404);
                return res.end("Contact not found");
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify(contact));
        }

        // If no ID → return all contacts
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(contacts));
    });
}

    // POST create contact
    else if (req.method === 'POST' && req.url === '/contacts') {

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {

            const newContact = JSON.parse(body);

            fs.readFile('contacts.json', (err, data) => {
                if (err) {
                    res.writeHead(500);
                    return res.end("Error reading file");
                }

                let contacts = JSON.parse(data);

                newContact.id = contacts.length > 0
                    ? contacts[contacts.length - 1].id + 1
                    : 1;

                contacts.push(newContact);

                fs.writeFile('contacts.json', JSON.stringify(contacts, null, 2), err => {
                    if (err) {
                        res.writeHead(500);
                        return res.end("Error writing file");
                    }

                    res.writeHead(201, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(newContact));
                });
            });

        });

    }

    // fallback
    else {
        res.writeHead(404);
        res.end("Route not found");
    }

});

server.listen(3000, () => {
    console.log("Server running on port 3000");
});