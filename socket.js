
const net = require("net");

const { Telnet } = require('telnet-client');
const readline = require("readline");
const { InstanceStatus } = require("@companion-module/base");

class RawSocket {
    constructor(btns) {
        this.btns = btns;
        this.connection = new Telnet();
        this.isConnecting = false;
        this.isConnected = false;
        this.retryDelay = 10000; // 10 seconds
        this.startConnectionLoop();
    }

startConnectionLoop() {
    const loop = async () => {
        if (this.destroyed) return; // Stop if class is destroyed

        if (!this.isConnected && !this.isConnecting) {
            await this.tryConnect();
        }

        // FIX: Assign to this.timer so destroy() can clear it
        this.timer = setTimeout(loop, this.retryDelay); 
    };

    loop();
}

destroy() {
    // FIX: Use this.btns.log, not this.log
    this.btns.log("debug", "Socket Destroy Called"); 
    this.destroyed = true;
    if (this.timer) {
        clearTimeout(this.timer);
    }
    this.resetConnection();
}

   async tryConnect() {
    this.btns.updateStatus(InstanceStatus.Connecting)
    this.isConnecting = true;
    this.hasReset = false; // allow future resets

    const params = {
        host: this.btns.config.host,
        port: this.btns.config.port,
        shellPrompt: '',
        timeout: 1500,
        negotiationMandatory: false,
        debug: true,
    };

    try {
        await this.connection.connect(params);
        this.connection.getSocket().setKeepAlive(true, 10000);
        this.btns.log("info", "Connected to device");
        this.isConnected = true;
        this.btns.updateStatus(InstanceStatus.Ok)

        this.connection.on('data', (data) => {
            this.handleData(data.toString());
        });

        this.connection.on('error', (err) => {
            // "err" will contain details like .code or .message
            this.btns.log("error", `Socket Error: ${err.code || err.message}`);
            this.btns.updateStatus(InstanceStatus.ConnectionFailure, err.code);
            this.resetConnection();
        });

        this.connection.on('close', (hadError) => {
            const reason = hadError ? "Transmission Error" : "Clean Closure/Timeout";
            this.btns.log("info", `Connection closed: ${reason}`);
            this.btns.updateStatus(InstanceStatus.Disconnected);
            //this.resetConnection();
        });

} catch (err) {
        // This catches failures during the initial handshake
        this.btns.log("error", `Initial Connection Failed: ${err.message}`);
        this.resetConnection();
    } finally {
        this.isConnecting = false;
    }

}


resetConnection() {
    if (this.hasReset) return;
    this.hasReset = true;

    this.isConnected = false;
    this.isConnecting = false;

    if (this.connection) {
        // Remove all listeners so old data stops hitting handleData
        this.connection.removeAllListeners(); 
        try {
            // Forcefully close the underlying socket
            this.connection.destroy(); 
        } catch (_) {}
    }

    this.connection = new Telnet();
}

    async write(data) {
        try {
            await this.connection.send(data);
        } catch (err) {
            this.btns.log("error", 'Send error:', err);
        }
    }

    handleData(chunk) {
        this.buffer += chunk;

        // While there's more than one start marker in the buffer
        let match;
        const regex =  /~00@[^\s]+/g;

        let starts = [];
        while ((match = regex.exec(this.buffer)) !== null) {
            starts.push(match.index);
        }

        // If we found two or more message starts, we can extract full messages
        while (starts.length >= 2) {
            const start = starts.shift();
            const end = starts[0];
            const message = this.buffer.slice(start, end).trim();
            if (message.includes("~00@alive") && !message.includes("Channel changed")){
                if(message.split(" ")[1].length != 8){
                    continue;
                }
                var channelStatus = this.btns.channelDict[message.split(" ")[1].substring(4,8)];
                var audStatus = this.btns.channelDict[message.split(" ")[1].substring(0,4)]
                if (this.btns.config.current != channelStatus){
                    this.btns.config.current = channelStatus;
                }
                if (this.btns.config.currentAudio != audStatus){
                    this.btns.config.currentAudio = audStatus;
                }
                if (channelStatus != audStatus && this.btns.config.audioFreeze!=1){
                    this.btns.config.audioFreeze==1;
                }
                this.btns.saveConfig(this.btns.config);
                this.btns.checkFeedbacks("ChannelStatus", "ChannelStatusAudio", "ChannelStatusAudioAudioNotSelected", "AudioFreezeStatus")

            }else if (message.includes("~00@ANATL") && message.includes("OK")){
                const val = message.split(" ")[1]
                const numericVal = parseInt(val);

                if (!isNaN(numericVal)) {
                    this.btns.config.current = numericVal;

                    // Use strict comparison and a fallback to prevent "undefined"
                    const isFrozen = String(this.btns.config.audioFreeze) === "1";
                    
                    if (!isFrozen) {
                        this.btns.config.currentAudio = numericVal;
                    } else {
                        // Fallback: If currentAudio is missing, keep it at the current numericVal 
                        // to prevent the property from being deleted.
                        this.btns.config.currentAudio = this.btns.config.currentAudio ?? numericVal;
                    }

                    this.btns.saveConfig(this.btns.config);
                }else if (message.includes("INS")){
                    this.btns.log("info", "Preset Saved")
                }else {
                    this.btns.config.layout = val;
                    this.btns.saveConfig(this.btns.config);
                    this.btns.startLayoutTimer();
                    
                }

            }else if (message.includes("~00@AUDFREEZE")){
                this.btns.config.audioFreeze = message.split(" ")[1];
                this.btns.saveConfig(this.btns.config);
                this.btns.checkFeedbacks("AudioFreezeStatus");
            }

        }

        // Trim the buffer to keep only the last part (the incomplete last message)
        if (starts.length === 1) {
            this.buffer = this.buffer.slice(starts[0]);
        } else {
            // If no valid start is left, clear the buffer
            this.buffer = '';
        }
    }
}

module.exports = { RawSocket };
