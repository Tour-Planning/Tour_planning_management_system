import { Send } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo() {
  return (
    <Link to="/" className="brand" aria-label="Tour planning and management home">
      <span className="brand-mark"><Send aria-hidden="true" size={18} /></span>
      <span>Tour planning &amp; management</span>
    </Link>
  )
}