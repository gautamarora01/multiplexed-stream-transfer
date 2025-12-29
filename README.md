# Multiplexed Stream File Transfer

The system operates by framing data into chunks prefixed with channel IDs and length headers (a unique channel ID is assigned to each file). This allows the server to correctly route binary data through a single shared medium and then to the appropriate decompression and decryption pipelines for each file simultaneously.

## Features:

- **Memory Efficient:** Processes files of any size with low memory overhead and backpressure handling.
- **Secure:** AES-256-CTR encryption applied via streaming ciphers, with an initialization vector (iv) passed from client to server first.
- **Compressed:** Integrated Gzip compression to reduce network payload.
- **Simultaneous:** Multiplexing allows multiple files to be received in parallel over a single connection.

## Workflow:

1. **Client Side:** `File Read Stream` -> `Gzip Transform` -> `Cipher Transform` -> `Multiplex Frame` -> `TCP Socket`

2. **Server Side:**
   `TCP Socket` -> `Demux Logic` -> `Decipher Transform` -> `Gunzip Transform` -> `File Write Stream`

## Usage:

1. Clone the repository:
   `git clone https://github.com/github/multiplexed-stream-file-transfer.git`

2. Navigate to the project directory:
   `cd multiplexed-stream-file-transfer`

3. Server (Receiver):
   `node server.js password<PASSWORD>`
   
4. Client (Sender):
   `node client.js localhost<SERVER_IP> 3000<PORT> password<PASSWORD> file1_path file2_path <SPACE_SEPARATED_FILE_PATHS>`


NOTE: Make sure the server is running before the client connects.

NOTE: The password used is pre-agreed upon by both client and server.

NOTE: To run client and server on different machines, everything is same except we need to use ngrok TCP tunnel, which connects to localhost:3000 and provide that IP_ADDRESS and PORT instead.

## Work to be Done:
- Adding a progress bar for each file at both client and server.
