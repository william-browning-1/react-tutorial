import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * cn — compose className strings safely.
 *
 * CONCEPT: two problems, two libraries.
 *   clsx     turns conditionals into a string: cn('p-2', isOpen && 'block')
 *   twMerge  resolves Tailwind conflicts by letting the LAST class win, so
 *            cn('p-2', 'p-4') gives 'p-4' instead of both fighting in the CSS.
 *
 * That second half is why a plain template literal is not good enough: it
 * would emit "p-2 p-4" and the winner would depend on stylesheet order, not
 * on the order you wrote them.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
