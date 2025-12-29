//compress, encrypt, send
import { createConnection } from "net";
import { basename } from "path";
import { createSecureClientStream } from "./utils.js";

const [, , host, port, password, ...files] = process.argv;

if(!host || !password || files.length === 0) {
    console.error('Usage: node client.js <SERVER_IP> <PORT> <PASSWORD> <SPACE_SEPARATED_FILE_PATHS>');
    process.exit(1);
}

function multiplexChannels(sources, destination) {
    let openChannels = sources.length;

    sources.forEach((source, i) => {

        //send metadata packet with filename
        const filename = Buffer.from(basename(files[i]));
        const metaHeader = Buffer.alloc(1 + 4 + filename.length);
        metaHeader.writeUInt8(i, 0); //channelID
        metaHeader.writeUint32BE(filename.length, 1);
        filename.copy(metaHeader, 5);
        destination.write(metaHeader);

        //send data packets
        source.on('data', (chunk) => {
            const outBuffer = Buffer.alloc(1 + 4 + chunk.length);
            outBuffer.writeUInt8(i, 0);
            outBuffer.writeUint32BE(chunk.length, 1);
            //console.log(`Sending packet to channel: ${i} (Size: ${chunk.length})`);
            chunk.copy(outBuffer, 5); 

            const canWrite = destination.write(outBuffer); //if false (due to backpressure), then wait for drain event
            if(!canWrite){
                source.pause();
                destination.once('drain', () => source.resume());
            }
            
        })
        .on('end', () => {
            if(--openChannels === 0) {
                destination.end();
            }
        });
    });
}

const socket = createConnection(port, host, () => {
    console.log(`Connected to ${host}:${port}\n`);
    const sourceStreams = files.map((file) => createSecureClientStream(file, password));
    multiplexChannels(sourceStreams, socket);
})

socket.on('close', () => {
    console.log('Connection closed.');
});

socket.on('error', (err) => {
    console.error('Error: ', err.message);
})