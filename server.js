//receive, decrypt, decompress, save
import { createWriteStream, existsSync, mkdirSync } from "fs";
import { createServer } from "net";
import { PassThrough, pipeline } from "stream";
import { createKey, createDirectoryRecursively } from "./utils.js";
import { createDecipheriv } from "crypto";
import { createGunzip } from "zlib";

const password = process.argv[2];
const port = 3000;

if(!password) {
    console.error('Usage: node server.js <PASSWORD>');
    process.exit(1);
}

if(!existsSync('./received')) mkdirSync('./received');

const server = createServer((socket) => {

    const channels = {};
    let isSocketClosed = false;

    function setUpChannel(channelId, filename) {
        console.log(`Channel ${channelId} initialized (Receiving File: ${filename})`);
        const entryPoint = new PassThrough();
        const key = createKey(password);
        createDirectoryRecursively(filename);

        channels[channelId] = {
            entryPoint,
            key,
            ivReceived: false,
            filename
        };
    }

    function processPayload(channelId, payload) {
            
        const channel = channels[channelId];

        if(!channel.ivReceived) {
            
            const iv = payload.slice(0,16);
            const decipherStream = createDecipheriv('aes-256-ctr',channel.key, iv);

            pipeline(
                channel.entryPoint,
                decipherStream,
                createGunzip(),
                createWriteStream(`./received/${Date.now()}_${channel.filename}`),
                (err) => {
                    if(err){
                        console.error(`Channel ${channelId} pipeline failed: `, err);
                    } else {
                        console.log(`File ${channel.filename} received successfuly.`);
                    }
                }
            );

            channel.ivReceived = true;

            if(payload.length > 16) channel.entryPoint.write(payload.slice(16)); //if there is more data in the same packet with the iv
        } 
        else { //we have received iv before
            channel.entryPoint.write(payload);
        }
    }

    socket.on('readable', () => {
        let header;

        while(!isSocketClosed && ((header = socket.read(5)) !== null)) {
            const channelId = header.readUInt8(0);
            const length = header.readUInt32BE(1);
            
            if(socket.readableLength < length) {
                socket.unshift(header);
                return; //exit the 'readable' handler
            }
            
            //console.log(`Receiving packet of length: ${length}`);
            let payload = socket.read(length);
            
            if(!channels[channelId]) { //only setup once when we receive metaHeader
                setUpChannel(channelId, payload.toString());
            } else {
                processPayload(channelId, payload);
            }
        }
    })
    .on('end', () => {
        process.nextTick(() => { //to ensure all data in the even loop is processed before closing entry point
            Object.values(channels).forEach((channel) => {
                if(channel.entryPoint) channel.entryPoint.end(); //close all file entry points
            })
        })
        console.log('Client signals end.');
    })
    .on('error', (err) => {
        console.error('Socket error: ', err.message);
        isSocketClosed = true;
    })
    .on('close', () => {
        console.log('Connection closed.');
        isSocketClosed = true;
    })
});

server.listen(port, () => {
    console.log(`Listening on port ${port}...\n`);
});