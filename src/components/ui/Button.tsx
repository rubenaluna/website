import { type FC, type ReactNode } from "react";

interface ButtonProps {
  children?: ReactNode;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
  download?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  className?: string;
}

export const Button: FC<ButtonProps> = ({
  children,
  href,
  onClick,
  icon,
  download,
  target,
  rel,
  ariaLabel,
  className = "",
}) => {
  const baseClasses =
    "border border-brand/40 bg-brand/10 text-brand inline-flex items-center gap-2 font-medium rounded-lg shadow-lg px-6 py-3 backdrop-blur-sm hover:bg-brand/20 transition-colors duration-300";

  const classes = `${baseClasses}  ${className}`;

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        download={download}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        className={classes}
      >
        {icon && icon}
        {children && <span>{children}</span>}
      </a>
    );
  }

  return (
    <button onClick={onClick} aria-label={ariaLabel} className={classes}>
      {icon && icon}
      {children && <span>{children}</span>}
    </button>
  );
};
