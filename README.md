# Multiplexed Stream File Transfer

The code operates by framing data into chunks prefixed with channel IDs and length headers (a unique channel ID is assigned to each file). This allows routing of binary data through a single shared medium and then to the appropriate decompression and decryption pipelines for each file simultaneously.

<p align="center">
   <img width="344" height="111" alt="image" src="https://github.com/user-attachments/assets/ec817e4d-6908-4f44-94ff-760d604d7a04" />
   <p>Source: https://nodejsdesignpatterns.com/</p>
</p>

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

3. Navigate to the project directory:

   `cd multiplexed-stream-file-transfer`

4. Server (Receiver):

   `node server.js password<PASSWORD>`
   
5. Client (Sender):
   
   `node client.js localhost<SERVER_IP> 3000<PORT> password<PASSWORD> file1_path file2_path <SPACE_SEPARATED_FILE_PATHS>`
   
After this, the files will be available at the ./received folder with Date.now() pre-appended to them
<p align="center">
   <img width="510" height="162" alt="image" src="https://github.com/user-attachments/assets/7d0ee4f0-1566-42a2-b470-d6d1e9429349" />
   <img width="218" height="77" alt="image" src="https://github.com/user-attachments/assets/a2fed62b-80d7-4c5e-9a35-9a40909e3284" />
</p>


NOTE: Make sure the server is running before the client connects.

NOTE: The password used is pre-agreed upon by both client and server.

NOTE: To run client and server on different machines, everything is same except we need to use ngrok TCP tunnel, which connects to localhost:3000 and provide that IP_ADDRESS and PORT instead.
## Work to be Done:
- Adding a progress bar for each file at both client and server.
