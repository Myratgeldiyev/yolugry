import clsx from 'clsx'

interface Props {
	className?: string
	secondary?: boolean
	children?: React.ReactNode
}
export const BaseSkeleton: React.FC<Props> = ({
	className,
	secondary = false,
	children,
}) => {
	return (
		<div
			className={clsx(
				'animate-pulse duration-300 rounded-[16px]  h-[100px]',
				className,
				{
					'bg-gray-100': secondary,
					'bg-gray-200': !secondary,
				}
			)}
		></div>
	)
}
