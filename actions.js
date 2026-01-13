
module.exports = function (self) {
	self.setActionDefinitions({
		SwitchChannel: {
			name: 'Switch Channel',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel Number',
					choices: Array.from({ length: 8 }, (_, i) => ({ id: i + 1, label: i + 1 })),
					default: 1,
				},
			],
			callback: async (event) => {
				const channel = event.options.channel
				const message = `#ANATL ${channel}\r\n`;
				self.socket.write(message)
			},
		},
		AudioFreeze: {
			name: 'Freeze Audio',
			callback: async (event) => {

				const message = `#AUDFREEZE 1\r\n`;
				self.socket.write(message)
			},
		},
		MessageInterval:{
			name: 'Message Interval',
			options: [
			{
				id: 'interval',
				type: 'textinput',
				label: 'Interval',
				default: '1'
			},
			],
			callback: async (event) => {
				const interval = event.options.interval
				const message = `#ANATA ${interval}\r\n`;
				self.socket.write(message);
			}
		},
		SetLayout: {
			name: 'Set Layout',
			options: [
				{
					id: 'layout',
					type: 'dropdown',
					label: 'Layout',
					choices: [{id: "F", label: "Fullscreen"}, {id: "Q", label: "Quad-Screen"}, {id: "S", label: "Focus"}],
					default: "F",
				},
			],
			callback: async (event) => {
				const layout = event.options.layout
				const message = `#ANATL ${layout}\r\n`;
				self.socket.write(message)
			},
		},
		SavePreset: {
			name: 'Save Preset',
			options: [
				{
					id: 'preset',
					type: 'dropdown',
					label: 'Preset Number',
					choices: Array.from({ length: 8 }, (_, i) => ({id: `F${i + 1}`,label: i + 1})),
					default: "F1",
				},
			],
			callback: async (event) => {
				const preset = event.options.preset
				const message = `#ANATL F11 INS ${preset}\r\n`;
				self.socket.write(message)
			},
		},
		LoadPreset: {
			name: 'Load Preset',
			options: [
				{
					id: 'preset',
					type: 'dropdown',
					label: 'Preset Number',
					choices: Array.from({ length: 8 }, (_, i) => ({id: `F${i + 1}`,label: i + 1})),
					default: "F1",
				},
			],
			callback: async (event) => {
				const preset = event.options.preset
				const message = `#ANATL ${preset}\r\n`;
				self.socket.write(message)
			},
		},
		
	})
}

