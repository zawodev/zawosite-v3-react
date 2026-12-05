// a stand-in Game Server for the e2e suite: echoes each short text message with the path it was opened on,
// written against node:http alone so the stack needs no extra image or package
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';

const port = Number(process.env['PORT'] ?? 8080);

const server = createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': 'text/plain' });
    response.end(`fixture-server ${request.url}\n`);
});

server.on('upgrade', (request, socket) => {
    const accept = createHash('sha1')
        .update(`${request.headers['sec-websocket-key']}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
        .digest('base64');
    socket.write(
        'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n' +
            `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
    );

    socket.on('data', (frame) => {
        const opcode = frame[0] & 0x0f;
        if (opcode === 0x8) return socket.end();
        // browsers mask every frame they send; the test's messages stay under 126 bytes
        const length = frame[1] & 0x7f;
        const mask = frame.subarray(2, 6);
        const payload = frame.subarray(6, 6 + length).map((byte, i) => byte ^ mask[i % 4]);
        const reply = Buffer.from(`fixture-server ${request.url} ${payload.toString()}`);
        socket.write(Buffer.concat([Buffer.from([0x81, reply.length]), reply]));
    });
});

server.listen(port, () => console.log(`fixture Game Server on ${port}`));
