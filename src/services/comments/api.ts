import fetchRequest from '@/shared/api/fetchRequest'
import { IReceivedComments, ISentComments } from './interfaces'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP

export const getReceivedComments = async (): Promise<IReceivedComments[]> => {
	const url = `${BASE_URL}/api/v1/user/received_comments`
	return fetchRequest<IReceivedComments[]>(url, {})
}

export const getSentComments = async (): Promise<ISentComments[]> => {
	const url = `${BASE_URL}/api/v1/user/sent_comments`
	return fetchRequest<ISentComments[]>(url, {})
}
