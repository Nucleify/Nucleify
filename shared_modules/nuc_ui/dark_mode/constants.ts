export const DARK_CLASS = 'p-dark'

export const STORAGE_KEY = 'nuc-dark-mode'

export const COOKIE_KEY = 'nuc-dark-mode'
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 365
export const COOKIE_REGEX = /(?:^|;\s*)nuc-dark-mode=([^;]*)/

export const DARK_MODE_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)nuc-dark-mode=([^;]*)/);if(m&&m[1]==='false'){document.documentElement.classList.remove('p-dark')}else{document.documentElement.classList.add('p-dark')}}catch(e){}})()`
