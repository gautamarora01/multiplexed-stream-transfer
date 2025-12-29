import { createCipheriv, randomBytes, scryptSync } from "crypto"
import { createReadStream, existsSync } from "fs";
import { dirname, join } from "path";
import { PassThrough, pipeline } from "stream";
import { createGzip } from "zlib";

export function createKey(password) {
    return scryptSync(password, 'salt', 32);
}

export function createSecureClientStream(file, password) {
    const key = createKey(password);
    const iv = randomBytes(16);
    const cipherStream = createCipheriv('aes-256-ctr', key, iv);

    const connector = new PassThrough();
    connector.write(iv); //Immediately push the IV into the connector

    pipeline(
        createReadStream(file),
        createGzip(),
        cipherStream,
        connector,
        (err) => {
            if(err){
                console.error(`Pipeline failed for ${file}: `, err);
            }
        }
    )

    return connector;
}

export function createDirectoryRecursively(filename) {
    const fullPath = join('./received',filename);
    const dir = dirname(fullPath);
    if(!existsSync(dir)) mkdirSync(dir, {recursive: true});
}