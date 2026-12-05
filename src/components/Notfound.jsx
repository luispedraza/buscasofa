import React from 'react'
import { Link } from 'react-router-dom'

const NotFound = () => (
  <div className="notfound-container">
    <h1>404</h1>
    <p>No hemos encontrado la página que buscas</p>
    <Link to="/">Volver al inicio</Link>
  </div>
)

export default NotFound
