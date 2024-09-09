'use client'
import Image from 'next/image'
import QRCode from 'qrcode'
import React from 'react'

export const QRCodes = () => {
	const [src, setSrc] = React.useState<string>('')

	React.useEffect(() => {
		const link = 'https://dev.yolugry.com/check-qrcode-query-params'
		if (link) {
			QRCode.toDataURL(link)
				.then(res => {
					console.log('Generated QR Code for link:', link), setSrc(res)
				})
				.catch(err => console.error('Error generating QR Code:', err))
		} else {
			console.error('No link provided')
		}
	}, [])
	return (
		<Image
			src={src}
			alt='QR code'
			className='w-[150px] xl:w-[200px] '
			width={100}
			height={100}
		/>
	)
}
