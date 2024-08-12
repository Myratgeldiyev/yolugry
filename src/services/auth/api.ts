import fetchRequest from '@/shared/api/fetchRequest'
import { CheckingProps, IRefreshToken, VerifyResponse } from './interfaces'

export const sendPhoneNumber = async (
	phone: string
): Promise<VerifyResponse> => {
	try {
		const data = await fetchRequest<VerifyResponse>(
			`${process.env.NEXT_PUBLIC_BASE_IP}api/v1/auth/verify`,
			{
				method: 'POST',
				body: JSON.stringify({ phone }),
				headers: {
					'Content-Type': 'application/json',
				},
			}
		)
		return data
	} catch (error) {
		console.error(error)
		throw error
	}
}

export const checkVerification = async (
	unique_id: string | null
): Promise<CheckingProps> => {
	try {
		const data = await fetchRequest<CheckingProps>(
			`${process.env.NEXT_PUBLIC_BASE_IP}api/v1/auth/verify/check`,
			{
				method: 'POST',
				body: JSON.stringify({ unique_id }),
				headers: {
					'Content-Type': 'application/json',

					Accept: 'application/json',
				},
			}
		)
		return data
	} catch (error) {
		console.error(error)
		throw error
	}
}

export const sendRefreshToken = async (
	accesToken: string | undefined
): Promise<IRefreshToken> => {
	try {
		const data = await fetchRequest<IRefreshToken>(
			`${process.env.NEXT_PUBLIC_BASE_IP}api/v1/auth/token/refresh`,
			{
				method: 'POST',
				body: JSON.stringify({ accesToken }),
			}
		)
		return data
	} catch (error) {
		console.error(error)
		throw error
	}
}
