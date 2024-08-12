import { create } from 'zustand'
import { ICity } from '../../../services/cities/interfaces'

interface CitiesState {
	getCities: () => Promise<ICity[]>
	searchCities: (params: string) => Promise<ICity[]>
	error?: string
}

const useCitiesStore = create<CitiesState>(set => ({
	getCities: async (): Promise<ICity[]> => {
		try {
			const response = await fetch(
				`${process.env.NEXT_PUBLIC_BASE_IP}api/v1/cities`,
				{
					method: 'GET',
					headers: {
						'Content-Type': 'application/json',
					},
				}
			)
			if (!response.ok) {
				throw new Error('Network response was not ok')
			}
			const data: ICity[] = await response.json()
			return data
		} catch (error) {
			set({ error: 'Error during update' })
			throw error
		}
	},
	searchCities: async (params: string): Promise<ICity[]> => {
		try {
			const response = await fetch(
				`${process.env.NEXT_PUBLIC_BASE_IP}api/v1/cities?search=${params}`,
				{
					method: 'GET',
					headers: {
						'Content-Type': 'application/json',
					},
				}
			)
			if (!response.ok) {
				throw new Error('Network response was not ok')
			}
			const data: ICity[] = await response.json()
			return data
		} catch (error) {
			set({ error: 'Error during update' })
			throw error
		}
	},
}))

export default useCitiesStore
