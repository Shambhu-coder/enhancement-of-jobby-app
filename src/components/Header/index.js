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
      <div className="header-container">
        <Link to="/">
          <button type="button" className="logo-button">
            <img
              src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
              alt="website logo"
              className="website-logo-header"
            />
          </button>
        </Link>
        <ul className="nav-links">
          <li>
            <Link to="/">
              <button type="button" className="nav-buttons">
                Home
              </button>
            </Link>
          </li>
          <li>
            <Link to="/jobs">
              <button type="button" className="nav-buttons">
                Jobs
              </button>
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
      </div>
    )
  }
}

export default withRouter(Header)
