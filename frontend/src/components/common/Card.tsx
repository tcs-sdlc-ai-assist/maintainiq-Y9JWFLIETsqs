import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hover = false,
}) => {
  return (
    <div
      className={clsx(
        'rounded-lg bg-white p-6 shadow-card transition-shadow duration-150',
        hover && 'hover:shadow-card-hover',
        className,
      )}
    >
      {children}
    </div>
  );
};
