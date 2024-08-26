import { Button } from '@/app/components/button'
import Image from 'next/image'
interface P {
	setValue: (val: string) => void
}
export const AddPhotos = ({ setValue }: P) => {
	return (
		<div className='flex flex-col w-full'>
			{/* Content */}
			<div className='w-full flex flex-col gap-3 mt-8'>
				<div className='w-full px-12'>
					<Image
						src='/driver-photo.svg'
						alt='driver'
						width={120}
						height={120}
						className='w-full'
					/>
				</div>
				<div className='flex flex-col gap-1 mt-2'>
					<h3 className='font-semibold text-[16px]'>Verification is simple </h3>
					<p>1.Upload a photo of your driving license</p>
					<p>2.Upload your photo</p>
				</div>
				<Button
					title='Start'
					className='bg-[--black-100] !rounded-lg w-full h-[55px]'
					onClick={() => setValue('upload')}
				/>
			</div>
		</div>
	)
}
