export interface IReceivedComments {
	verified: boolean
	from_user: {
		id: string
		avatar: string
		first_name: string
	}
	to_uset: {
		id: string
		avatar: string
		first_name: string
	}
	rating: number
	text: string
	time: string
}

export interface ISentComments {
	verified: boolean
	from_user: {
		id: string
		avatar: string
		first_name: string
	}
	to_uset: {
		id: string
		avatar: string
		first_name: string
	}
	rating: number
	text: string
	time: string
}
