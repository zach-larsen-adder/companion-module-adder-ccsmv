const { combineRgb } = require('@companion-module/base')

module.exports = async function (self) {
	self.setFeedbackDefinitions({
		ChannelStatus: {
			name: 'Channel Status',
			type: 'boolean',
			label: 'Channel Status',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					choices: Array.from({ length: 8 }, (_, i) => ({ id: i + 1, label: i + 1 })),
					default: 1,
				},
			],
			callback: (feedback) => {
				
				if (feedback.options.channel == self.config.current) {
					return true
				} else {
					return false
				}
			},
		},
		AudioFreezeStatus: {
			name: 'Audio Freeze Status',
			type: 'boolean',
			label: 'Audio Freeze Status',
			callback: (feedback) => {
				if (self.config.audioFreeze == 1) {
					return true
				} else {
					return false
				}
			}
		},
		LayoutStatus: {
			name: 'Layout Status',
			type: 'boolean',
			label: 'Channel Status',
			options: [
				{
					id: 'layout',
					type: 'dropdown',
					label: 'Layout',
					choices: [
								{ id: "F", label: "Fullscreen" },
								{ id: "Q", label: "Quad-Screen" },
								{ id: "S", label: "Focus" },
								...Array.from({ length: 8 }, (_, i) => ({ id: `F${i + 1}`, label: `Preset ${i + 1}` }))
							],
					default: "F",
				},
			],
			callback: (feedback) => {
				
				if (feedback.options.layout == self.config.layout && self.showLayout) {
					return true
				} else {
					return false
				}
			},
		},
		ChannelStatusAudio: {
			name: 'Channel Status With Audio when selected',
			type: 'boolean',
			label: 'Channel Status',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					choices: Array.from({ length: 8 }, (_, i) => ({ id: i + 1, label: i + 1 })),
					default: 1,
				},
			],
			callback: (feedback) => {
				if (feedback.options.channel == self.config.current && self.config.current == self.config.currentAudio && self.config.audioFreeze == 1) {
					return true
				} else {
					return false
				}
			},
		},
		ChannelStatusAudioAudioNotSelected: {
			name: 'Channel Status With Audio when not selected',
			type: 'boolean',
			label: 'Channel Status',
			options: [
				{
					id: 'channel',
					type: 'dropdown',
					label: 'Channel',
					choices: Array.from({ length: 8 }, (_, i) => ({ id: i + 1, label: i + 1 })),
					default: 1,
				},
			],
			callback: (feedback) => {
				
				if (feedback.options.channel == self.config.currentAudio && feedback.options.channel != self.config.current && self.config.audioFreeze ==1) {
					return true
				} else {
					return false
				}
			},
		},
	})
}
