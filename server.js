const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {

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

            if (id) {
                const contact = contacts.find(c => c.id == id);

                if (!contact) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({
                        error: "Contact not found"
                    }));
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify(contact));
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(contacts));
        });
    }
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
    else if (req.method === 'PUT' && req.url.startsWith('/contacts')) {

        const urlParts = req.url.split('?');
        const query = new URLSearchParams(urlParts[1]);
        const id = query.get('id');

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {

            const updatedData = JSON.parse(body);

            fs.readFile('contacts.json', (err, data) => {
                if (err) {
                    res.writeHead(500);
                    return res.end("Error reading file");
                }

                let contacts = JSON.parse(data);

                const index = contacts.findIndex(c => c.id == id);

                if (index === -1) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({
                        error: "Contact not found"
                    }));
                }

                contacts[index] = {
                    ...contacts[index],
                    ...updatedData
                };

                fs.writeFile('contacts.json', JSON.stringify(contacts, null, 2), err => {
                    if (err) {
                        res.writeHead(500);
                        return res.end("Error writing file");
                    }

                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(contacts[index]));
                });
            });
        });
    }
    else if (req.method === 'DELETE' && req.url.startsWith('/contacts')) {

        const urlParts = req.url.split('?');
        const query = new URLSearchParams(urlParts[1]);
        const id = query.get('id');

        fs.readFile('contacts.json', (err, data) => {
            if (err) {
                res.writeHead(500);
                return res.end("Error reading file");
            }

            let contacts = JSON.parse(data);

            const index = contacts.findIndex(c => c.id == id);

            if (index === -1) {
                res.writeHead(404, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({
                    error: "Contact not found"
                }));
            }

            const deleted = contacts.splice(index, 1);

            fs.writeFile('contacts.json', JSON.stringify(contacts, null, 2), err => {
                if (err) {
                    res.writeHead(500);
                    return res.end("Error writing file");
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(deleted[0]));
            });
        });
    }
    else {
        res.writeHead(404);
        res.end("Route not found");
    }

});

server.listen(3000, () => {
    console.log("Contacts API running on port 3000");
});