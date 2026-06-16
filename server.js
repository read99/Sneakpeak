const http = require('http');

let orders = [];
let subscribers = [];
let messages = [];

http.createServer(function (req, res) {
    console.log(req.url);

    res.writeHead(200, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
    });

    const urlParts = req.url.split('/');
    const action = urlParts[1];

    // ORDERS
    if (action == 'add' && urlParts[2]) {
        const shoeName = decodeURIComponent(urlParts[2]);
        const price = urlParts[3];
        orders.push({ shoeName: shoeName, price: price });
        console.log('Orders:', orders);
        res.end(JSON.stringify(orders));

    // SUBSCRIBERS
    } else if (action == 'subscribe' && urlParts[2]) {
        const email = urlParts[2];
        subscribers.push({ email: email });
        console.log('Subscribers:', subscribers);
        res.end(JSON.stringify(subscribers));

    // MESSAGES
    } else if (action == 'contact' && urlParts[2]) {
        const name = decodeURIComponent(urlParts[2]);
        const email = decodeURIComponent(urlParts[3]);
        const subject = decodeURIComponent(urlParts[4]);
        const message = decodeURIComponent(urlParts[5]);
        messages.push({ name: name, email: email, subject: subject, message: message });
        console.log('Messages:', messages);
        res.end(JSON.stringify(messages));

    // DEFAULT - return orders
    } else {
        res.end(JSON.stringify(orders));
    }

}).listen(3000);