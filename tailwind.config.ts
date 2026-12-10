import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

import { TAB_DURATION_MS } from "./src/lib/motion";

/* Catppuccin Mocha twice: `ctp-*` is the palette itself, the semantic names
   (background/card/primary/...) are what shadcn/ui consumes. Same HSL variables. */
export default {
	darkMode: ["class"],
	content: [
		"./index.html",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					foreground: 'hsl(var(--success-foreground))'
				},
				info: {
					DEFAULT: 'hsl(var(--info))',
					foreground: 'hsl(var(--info-foreground))'
				},
				warning: {
					DEFAULT: 'hsl(var(--warning))',
					foreground: 'hsl(var(--warning-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},

				/* Catppuccin Mocha palette */
				'ctp-rosewater': 'hsl(var(--ctp-rosewater))',
				'ctp-flamingo': 'hsl(var(--ctp-flamingo))',
				'ctp-pink': 'hsl(var(--ctp-pink))',
				'ctp-mauve': 'hsl(var(--ctp-mauve))',
				'ctp-red': 'hsl(var(--ctp-red))',
				'ctp-maroon': 'hsl(var(--ctp-maroon))',
				'ctp-peach': 'hsl(var(--ctp-peach))',
				'ctp-yellow': 'hsl(var(--ctp-yellow))',
				'ctp-green': 'hsl(var(--ctp-green))',
				'ctp-teal': 'hsl(var(--ctp-teal))',
				'ctp-sky': 'hsl(var(--ctp-sky))',
				'ctp-sapphire': 'hsl(var(--ctp-sapphire))',
				'ctp-blue': 'hsl(var(--ctp-blue))',
				'ctp-lavender': 'hsl(var(--ctp-lavender))',
				'ctp-text': 'hsl(var(--ctp-text))',
				'ctp-subtext1': 'hsl(var(--ctp-subtext1))',
				'ctp-subtext0': 'hsl(var(--ctp-subtext0))',
				'ctp-overlay2': 'hsl(var(--ctp-overlay2))',
				'ctp-overlay1': 'hsl(var(--ctp-overlay1))',
				'ctp-overlay0': 'hsl(var(--ctp-overlay0))',
				'ctp-surface2': 'hsl(var(--ctp-surface2))',
				'ctp-surface1': 'hsl(var(--ctp-surface1))',
				'ctp-surface0': 'hsl(var(--ctp-surface0))',
				'ctp-base': 'hsl(var(--ctp-base))',
				'ctp-mantle': 'hsl(var(--ctp-mantle))',
				'ctp-crust': 'hsl(var(--ctp-crust))'
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'var(--radius)',
				sm: 'var(--radius)'
			},
			transitionDuration: {
				/* Navbar chrome (tab links) moves on the tab clock; the panel slide itself is
				   driven from src/components/TabPanelStage.tsx with the same token. */
				tab: `${TAB_DURATION_MS}ms`
			}
		}
	},
	plugins: [tailwindcssAnimate],
} satisfies Config;
