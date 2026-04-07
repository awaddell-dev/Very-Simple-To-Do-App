const server = require('./app');

const port = 8484;

server.listen(port, () => {
    console.log(`Server is listening on ${port}`);
});
