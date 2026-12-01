/** @type {import('tailwindcss').Config} */
export default {
    content: ['./src/**/*.{html,js,svelte,ts}', './node_modules/flowbite-svelte/**/*.{html,js,svelte,ts}'],
    theme: {
        extend: {
            colors:
            // { 'custom-accent': '#000000', 'custom-accent-dark': '#111827', 'custom-accent-light': '#4b5563', 'custom-accent-darker': '#030712' }, // Dark
            // {
            //     'custom-main': '#E63946', 'custom-secondary': '#F1FAEE', 'custom-accent-dark': '#0c4a6e', 'custom-accent': '#457B9D', 'custom-accent-light': '#0369a1',
            // },


            {
                'custom-main': '#0C5983',
                'custom-secondary': '#118AB2',
                'custom-accent': '#EF476F',
                'custom-error': '#EF476F',
                'custom-warning': '#FFD166',
                'custom-success': '#16a34a',

            }

            // custom-main, custom-secondary, custom-accent, custom-error, custom-warning, custom-success
        },

        plugins: [require('flowbite/plugin')],
        darkMode: 'selector',
    }
}

