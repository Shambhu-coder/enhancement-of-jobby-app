import {Link, withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import {Component} from 'react'
import './index.css'

class Header extends Component {
  onClickLogout = () => {
    const {history} = this.props
    Cookies.remove('jwt_token')
    history.replace('/login')
  }

  render() {
    return (
      <nav className="header-container">
        <Link to="/">
          <img
            src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
            alt="website logo"
            className="website-logo-header"
          />
        </Link>
        <ul className="nav-links">
          <li>
            <Link to="/" className="nav-link-item">
              Home
            </Link>
          </li>
          <li>
            <Link to="/jobs" className="nav-link-item">
              Jobs
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="logout-button"
              onClick={this.onClickLogout}
            >
              Logout
            </button>
          </li>
        </ul>
      </nav>
    )
  }
}

export default withRouter(Header)