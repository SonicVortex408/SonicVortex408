export const GH = 'https://github.com/SonicVortex408/'
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const Links = ({ demo, code }) => (
  <p className="links">
    {demo && <a className="btn" href={demo} target="_blank" rel="noreferrer">Open the live demo</a>}
    <a className="link" href={GH + code} target="_blank" rel="noreferrer">View the code</a>
  </p>
)
