const { InstanceBase, Regex, runEntrypoint, InstanceStatus } = require('@companion-module/base')
const UpgradeScripts = require('./upgrades')
const UpdateActions = require('./actions')
const UpdateFeedbacks = require('./feedbacks')
const UpdateVariableDefinitions = require('./variables')
const { RawSocket } = require('./socket')

class ModuleInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
	}

	async init(config) {
		this.config = config

		this.updateStatus(InstanceStatus.Disconnected)

		this.config.current = this.config.current ?? 1;
		this.config.currentAudio = this.config.currentAudio ?? 1;
		this.config.audioFreeze = this.config.audioFreeze ?? 0;
		this.layoutTimer = null;
		this.showLayout = false;
		this.channelDict = {
			fffe: 1,
			fffd: 2,
			fffb: 3,
			fff7: 4,
			ffef: 5,
			ffdf: 6,
			ffbf: 7,
			ff7f: 8,
		}

		this.config.layout = this.config.layout ? this.config.layout : "F";
		this.updateActions() // export actions
		this.updateFeedbacks() // export feedbacks
		this.updateVariableDefinitions() // export variable definitions
		if (this.config.host != null)
		{
			this.socket = new RawSocket(this)
		}else{
			this.log("info", "Null IP")
			this.socket = null;
		}
	}
	// When module gets deleted
	async destroy() {

		if (this.layoutTimer){
			clearTimeout(this.layoutTimer);
			this.layoutTimer=null;
		}
		this.log('debug', 'destroy')
	}

	async configUpdated(config) {
		this.config = config
		if (this.socket) {
				this.socket.destroy();
				this.socket = null;
			}

			if (this.config.host) {
				this.socket = new RawSocket(this);
			}
	}

	startLayoutTimer() {
		if (this.layoutTimer){
			clearInterval(this.layoutTimer);
		}

		this.showLayout=true;
		this.checkFeedbacks("LayoutStatus");

		this.layoutTimer = setInterval(async() => {
			this.showLayout=false;
			this.checkFeedbacks("LayoutStatus");
		}, 5000)

	}
	// Return config fields for web config
	getConfigFields() {
		return [
			{
				type: 'textinput',
				id: 'host',
				label: 'Target IP',
				width: 8,
				regex: Regex.IP,
			},
			{
				type: 'textinput',
				id: 'port',
				label: 'Target Port',
				width: 4,
				regex: Regex.PORT,
			},
		]
	}

	updateActions() {
		UpdateActions(this)
	}

	updateFeedbacks() {
		UpdateFeedbacks(this)
	}

	updateVariableDefinitions() {
		UpdateVariableDefinitions(this)
	}
}

runEntrypoint(ModuleInstance, UpgradeScripts)
