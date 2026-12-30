import styles from './Button.module.css'

export function PrimaryButton({ children, ...props }: { children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button className={styles.primaryButton} {...props}>
            {children}
        </button>
    )
}

export function SecondaryButton({ children, ...props }: { children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button className={styles.secondaryButton} {...props}>
            {children}
        </button>
    )
}

export function DangerButton({ children, ...props }: { children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button className={styles.dangerButton} {...props}>
            {children}
        </button>
    )
}