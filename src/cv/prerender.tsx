import { renderToStaticMarkup } from 'react-dom/server'
import { CvPage } from './CvPage.tsx'

/** Le CV en HTML, écrit dans cv.html au moment du build (voir seo.ts). */
export const renderCv = () => renderToStaticMarkup(<CvPage home="/" />)
