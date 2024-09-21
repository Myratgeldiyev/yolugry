import fetchRequest from '@/shared/api/fetchRequest'
import { IAboutPassengers, ILinks, Ilogo, ITerms } from './interfaces'
const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP
export const getLogo = async (theme: string): Promise<Ilogo> => {
	const url = `${BASE_URL}api/v1/settings/logo?type=web&theme=${theme}`

	return fetchRequest<Ilogo>(url, {
		method: 'GET',
	})
}
export const getTerms = async (): Promise<ITerms> => {
	const url = `${BASE_URL}api/v1/settings/terms`
	return fetchRequest<ITerms>(url, {})
}

export const getLinks = async (): Promise<ILinks[]> => {
	const url = `${BASE_URL}api/v1/settings/links`
	return fetchRequest<ILinks[]>(url, {})
}
export const getAboutPassengers = async (
	locale: string
): Promise<IAboutPassengers> => {
	const url = `${BASE_URL}api/v1/settings/about-passengers`
	return fetchRequest<IAboutPassengers>(url, {}, false, locale)
}

export const getAboutDrivers = async (
	locale: string
): Promise<IAboutPassengers> => {
	const url = `${BASE_URL}api/v1/settings/about-drivers`
	return fetchRequest<IAboutPassengers>(url, {}, false, locale)
}
