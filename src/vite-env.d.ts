/// <reference types="vite/client" />
declare const __SHA__: string;
declare namespace JSX {
  interface IntrinsicElements {
    'ai-menu': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { chat?: string };
    'app-cover': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
  }
}
