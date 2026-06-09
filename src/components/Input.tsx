import type { RefObject } from 'react'
import styles from './Input.module.css'

export function TextInput({ref, className, ...props} : { ref: RefObject<HTMLInputElement | null> }& React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input type="text" ref={ref} className={styles.textInput + ' ' + className} {...props} />
    )
}