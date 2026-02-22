import {Redirect, withRouter, Link} from 'react-router-dom'
import Loader from 'react-loader-spinner'
import {Component} from 'react'
import Cookies from 'js-cookie'
import {BsSearch} from 'react-icons/bs'
import {FaStar} from 'react-icons/fa'
import {IoLocation, IoBag} from 'react-icons/io5'
import Header from '../Header'
import './index.css'

const apiStatusCons = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  inProgress: 'IN_PROGRESS',
  noJobs: 'NO_JOBS',
  failure: 'FAILURE',
}

const employmentTypesList = [
  {
    label: 'Full Time',
    employmentTypeId: 'FULLTIME',
  },
  {
    label: 'Part Time',
    employmentTypeId: 'PARTTIME',
  },
  {
    label: 'Freelance',
    employmentTypeId: 'FREELANCE',
  },
  {
    label: 'Internship',
    employmentTypeId: 'INTERNSHIP',
  },
]

const salaryRangesList = [
  {
    salaryRangeId: '1000000',
    label: '10 LPA and above',
  },
  {
    salaryRangeId: '2000000',
    label: '20 LPA and above',
  },
  {
    salaryRangeId: '3000000',
    label: '30 LPA and above',
  },
  {
    salaryRangeId: '4000000',
    label: '40 LPA and above',
  },
]

class Jobs extends Component {
  state = {
    profileDetails: {},
    jobsDetails: [],
    profileDetailsStatus: apiStatusCons.initial,
    jobsApiStatus: apiStatusCons.initial,
    typeOfEmployments: [],
    salaryRange: '',
    searchInput: '',
    searchValue: '',
  }

  componentDidMount() {
    this.getProfileDetails()
    this.getJobs()
  }

  getJobs = async () => {
    const {searchValue, typeOfEmployments, salaryRange} = this.state
    const employmentTypesCommaSeparated = typeOfEmployments.join(',')
    console.log(employmentTypesCommaSeparated)
    console.log(employmentTypesCommaSeparated.typeof)

    this.setState({jobsApiStatus: apiStatusCons.inProgress})
    const jwtToken = Cookies.get('jwt_token')

    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentTypesCommaSeparated}&minimum_package=${salaryRange}&search=${searchValue}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const {jobs} = data
      if (jobs.length === 0) {
        this.setState({jobsApiStatus: apiStatusCons.noJobs})
      } else {
        const jobsList = jobs.map(each => ({
          companyLogoUrl: each.company_logo_url,
          employmentType: each.employment_type,
          id: each.id,
          jobDescription: each.job_description,
          location: each.location,
          packagePerAnnum: each.package_per_annum,
          rating: each.rating,
          title: each.title,
        }))
        this.setState({
          jobsApiStatus: apiStatusCons.success,
          jobsDetails: jobsList,
        })
      }
    } else {
      this.setState({jobsApiStatus: apiStatusCons.failure})
    }
  }

  renderJobsDetails = () => {
    const {jobsApiStatus} = this.state
    switch (jobsApiStatus) {
      case apiStatusCons.success:
        return this.renderJobsDetailsSuccessView()
      case apiStatusCons.noJobs:
        return this.renderNoJobs()
      case apiStatusCons.inProgress:
        return this.renderLoader()
      case apiStatusCons.failure:
        return this.renderJobsFailureView()
      default:
        return null
    }
  }

  renderNoJobs = () => (
    <div className="no-jobs-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
        alt="no jobs"
        className="no-jobs-img"
      />
      <h1 className="no-jobs-heading">No Jobs Found</h1>
      <p className="no-jobs-description">
        We could not find any jobs. Try other filters.
      </p>
    </div>
  )

  renderJobsDetailsSuccessView = () => {
    const {jobsDetails} = this.state
    return (
      <ul className="job-details-container">
        {jobsDetails.map(each => (
          <li className="job-item-container" key={each.id}>
            <Link to={`jobs/${each.id}`} className="job-link-item">
              <div className="job-item-header">
                <img
                  src={each.companyLogoUrl}
                  alt="company logo"
                  className="company-logo"
                />
                <div className="comapany-name-rating">
                  <h1 className="comapany-name">{each.title}</h1>
                  <div className="rating-container">
                    <FaStar className="star-img" />
                    <p className="rating">{each.rating}</p>
                  </div>
                </div>
              </div>
              <div className="location-salary-container">
                <div className="location-job-type">
                  <div className="location-container">
                    <IoLocation />
                    <p className="location">{each.location}</p>
                  </div>
                  <div className="job-type-container">
                    <IoBag />
                    <p className="job-type">{each.employmentType}</p>
                  </div>
                </div>
                <p className="package">{each.packagePerAnnum}</p>
              </div>
              <hr />
              <h1 className="description-header">Description</h1>
              <p className="description">{each.jobDescription}</p>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  renderJobsFailureView = () => {
    const onClickJobsRetry = () => this.getJobs()
    return (
      <div className="jobs-failure-container">
        <img
          src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
          className="jobs-failure-img"
          alt="failure view"
        />
        <h1 className="jobs-failure-heading">Oops! Something Went Wrong</h1>
        <p className="jobs-failure-description">
          We cannot seem to find the page you are looking for.
        </p>
        <button
          className="retry-button"
          type="button"
          onClick={onClickJobsRetry}
        >
          Retry
        </button>
      </div>
    )
  }

  getProfileDetails = async () => {
    this.setState({profileDetailsStatus: apiStatusCons.inProgress})

    const jwtToken = Cookies.get('jwt_token')

    const url = 'https://apis.ccbp.in/profile'
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const profileDetailsRes = data.profile_details
      const profileDetails = {
        name: profileDetailsRes.name,
        profileImageUrl: profileDetailsRes.profile_image_url,
        shortBio: profileDetailsRes.short_bio,
      }
      this.setState({
        profileDetails,
        profileDetailsStatus: apiStatusCons.success,
      })
    } else {
      this.setState({profileDetailsStatus: apiStatusCons.failure})
    }
  }

  renderProfileDetailsSuccessView = () => {
    const {profileDetails} = this.state
    const {name, profileImageUrl, shortBio} = profileDetails
    return (
      <div className="profile-details-container">
        <img src={profileImageUrl} alt="profile" className="profile-img" />
        <h1 className="profile-name">{name}</h1>
        <p className="short-bio">{shortBio}</p>
      </div>
    )
  }

  renderProfileDetails = () => {
    const {profileDetailsStatus} = this.state
    switch (profileDetailsStatus) {
      case apiStatusCons.success:
        return this.renderProfileDetailsSuccessView()
      case apiStatusCons.inProgress:
        return this.renderLoader()
      case apiStatusCons.failure:
        return this.renderProfileDetailsFailureView()
      default:
        return null
    }
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderProfileDetailsFailureView = () => {
    const onClickRetry = () => {
      this.setState(this.getProfileDetails)
    }

    return (
      <div className="profile-details-failure-view">
        <button className="retry-button" type="button" onClick={onClickRetry}>
          Retry
        </button>
      </div>
    )
  }

  renderFilterDetails = () => {
    const {typeOfEmployments, salaryRange} = this.state
    console.log(typeOfEmployments, salaryRange)
    const onChangeEmployment = event => {
      this.setState(prevState => {
        const isIncludes = prevState.typeOfEmployments.includes(
          event.target.value,
        )
        if (isIncludes) {
          return {
            typeOfEmployments: prevState.typeOfEmployments.filter(
              each => each !== event.target.value,
            ),
          }
        }
        return {
          typeOfEmployments: [
            ...prevState.typeOfEmployments,
            event.target.value,
          ],
        }
      }, this.getJobs)
    }

    const onChangeSalaryRange = event => {
      this.setState({salaryRange: event.target.value}, this.getJobs)
    }

    return (
      <div className="filter-container">
        <h1 className="filter-heading">Type of Employment</h1>
        <ul className="employment-items">
          {employmentTypesList.map(each => (
            <li className="employment-item" key={each.employmentTypeId}>
              <input
                type="checkbox"
                value={each.employmentTypeId}
                id={each.employmentTypeId}
                onChange={onChangeEmployment}
              />
              <label className="checkbox-label" htmlFor={each.employmentTypeId}>
                {each.label}
              </label>
            </li>
          ))}
        </ul>
        <hr className="hr-line" />
        <h1 className="filter-heading">Salary Range</h1>
        <ul className="employment-items">
          {salaryRangesList.map(each => (
            <li className="employment-item" key={each.salaryRangeId}>
              <input
                type="radio"
                name="salaryRange"
                value={each.salaryRangeId}
                id={each.salaryRangeId}
                onChange={onChangeSalaryRange}
                checked={salaryRange === each.salaryRangeId}
              />
              <label className="checkbox-label" htmlFor={each.salaryRangeId}>
                {each.label}
              </label>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onClickSearchBtn = () => {
    const {searchInput} = this.state
    this.setState({searchValue: searchInput}, this.getJobs)
  }

  render() {
    const {searchInput} = this.state
    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken === undefined) {
      return <Redirect to="/login" />
    }
    return (
      <div className="jobs-container">
        <Header />
        <div className="jobs-filter-container">
          <div className="side-bar">
            {this.renderProfileDetails()}
            <hr className="hr-line" />
            {this.renderFilterDetails()}
          </div>
          <div className="main-jobs-container">
            <div className="search-input-container">
              <input
                type="search"
                className="search-input"
                placeholder="Search"
                value={searchInput}
                onChange={this.onChangeSearchInput}
              />
              <button
                type="button"
                className="search-button"
                data-testid="searchButton"
                onClick={this.onClickSearchBtn}
              >
                <BsSearch className="search-icon" />
              </button>
            </div>
            {this.renderJobsDetails()}
          </div>
        </div>
      </div>
    )
  }
}

export default withRouter(Jobs)
