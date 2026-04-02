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
  {label: 'Full Time', employmentTypeId: 'FULLTIME'},
  {label: 'Part Time', employmentTypeId: 'PARTTIME'},
  {label: 'Freelance', employmentTypeId: 'FREELANCE'},
  {label: 'Internship', employmentTypeId: 'INTERNSHIP'},
]

const salaryRangesList = [
  {salaryRangeId: '1000000', label: '10 LPA and above'},
  {salaryRangeId: '2000000', label: '20 LPA and above'},
  {salaryRangeId: '3000000', label: '30 LPA and above'},
  {salaryRangeId: '4000000', label: '40 LPA and above'},
]

const locationsList = [
  {locationId: 'Hyderabad', label: 'Hyderabad'},
  {locationId: 'Bangalore', label: 'Bangalore'},
  {locationId: 'Chennai', label: 'Chennai'},
  {locationId: 'Delhi', label: 'Delhi'},
  {locationId: 'Mumbai', label: 'Mumbai'},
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
    selectedLocations: [],
  }

  componentDidMount() {
    this.getProfileDetails()
    this.getJobs()
  }

  getJobs = async () => {
    const {searchValue, typeOfEmployments, salaryRange} = this.state
    const employmentTypesCommaSeparated = typeOfEmployments.join(',')

    this.setState({jobsApiStatus: apiStatusCons.inProgress})
    const jwtToken = Cookies.get('jwt_token')

    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentTypesCommaSeparated}&minimum_package=${salaryRange}&search=${searchValue}`
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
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

  getFilteredJobs = () => {
    const {jobsDetails, selectedLocations} = this.state
    if (selectedLocations.length === 0) return jobsDetails
    return jobsDetails.filter(job => selectedLocations.includes(job.location))
  }

  getProfileDetails = async () => {
    this.setState({profileDetailsStatus: apiStatusCons.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const url = 'https://apis.ccbp.in/profile'
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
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
      this.setState({profileDetails, profileDetailsStatus: apiStatusCons.success})
    } else {
      this.setState({profileDetailsStatus: apiStatusCons.failure})
    }
  }

  onChangeEmployment = event => {
    this.setState(prevState => {
      const isIncluded = prevState.typeOfEmployments.includes(event.target.value)
      if (isIncluded) {
        return {
          typeOfEmployments: prevState.typeOfEmployments.filter(
            each => each !== event.target.value,
          ),
        }
      }
      return {
        typeOfEmployments: [...prevState.typeOfEmployments, event.target.value],
      }
    }, this.getJobs)
  }

  onChangeSalaryRange = event => {
    this.setState({salaryRange: event.target.value}, this.getJobs)
  }

  onChangeLocation = event => {
    const {value} = event.target
    this.setState(prevState => {
      const isIncluded = prevState.selectedLocations.includes(value)
      if (isIncluded) {
        return {
          selectedLocations: prevState.selectedLocations.filter(
            loc => loc !== value,
          ),
        }
      }
      return {selectedLocations: [...prevState.selectedLocations, value]}
    })
  }

  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onClickSearchButton = () => {
    const {searchInput} = this.state
    this.setState({searchValue: searchInput}, this.getJobs)
  }

  onKeyDownSearch = event => {
    if (event.key === 'Enter') {
      const {searchInput} = this.state
      this.setState({searchValue: searchInput}, this.getJobs)
    }
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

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

  renderProfileDetailsFailureView = () => {
    const onClickRetry = () => this.getProfileDetails()
    return (
      <div className="profile-details-failure-view">
        <button className="retry-button" type="button" onClick={onClickRetry}>
          Retry
        </button>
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
    const filteredJobs = this.getFilteredJobs()
    if (filteredJobs.length === 0) return this.renderNoJobs()

    return (
      <ul className="job-details-container">
        {filteredJobs.map(each => (
          <li className="job-item-container" key={each.id}>
            <Link to={`/jobs/${each.id}`} className="job-link-item">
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

  renderJobsFailureView = () => (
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
        onClick={this.getJobs}
      >
        Retry
      </button>
    </div>
  )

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

  renderFilterDetails = () => {
    const {typeOfEmployments, salaryRange, selectedLocations} = this.state
    return (
      <div className="filter-details-container">
        {this.renderProfileDetails()}
        <hr className="filter-hr" />
        <h1 className="filter-heading">Type of Employment</h1>
        <ul className="employment-type-list">
          {employmentTypesList.map(each => (
            <li className="employment-type-item" key={each.employmentTypeId}>
              <input
                type="checkbox"
                id={each.employmentTypeId}
                value={each.employmentTypeId}
                className="checkbox-input"
                onChange={this.onChangeEmployment}
                checked={typeOfEmployments.includes(each.employmentTypeId)}
              />
              <label
                htmlFor={each.employmentTypeId}
                className="checkbox-label"
              >
                {each.label}
              </label>
            </li>
          ))}
        </ul>
        <hr className="filter-hr" />
        <h1 className="filter-heading">Salary Range</h1>
        <ul className="salary-range-list">
          {salaryRangesList.map(each => (
            <li className="salary-range-item" key={each.salaryRangeId}>
              <input
                type="radio"
                id={each.salaryRangeId}
                name="salaryRange"
                value={each.salaryRangeId}
                className="radio-input"
                onChange={this.onChangeSalaryRange}
                checked={salaryRange === each.salaryRangeId}
              />
              <label htmlFor={each.salaryRangeId} className="radio-label">
                {each.label}
              </label>
            </li>
          ))}
        </ul>
        <hr className="filter-hr" />
        <h1 className="filter-heading">Location</h1>
        <ul className="location-filter-list">
          {locationsList.map(each => (
            <li className="location-filter-item" key={each.locationId}>
              <input
                type="checkbox"
                id={each.locationId}
                value={each.locationId}
                className="checkbox-input"
                onChange={this.onChangeLocation}
                checked={selectedLocations.includes(each.locationId)}
              />
              <label htmlFor={each.locationId} className="checkbox-label">
                {each.label}
              </label>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  render() {
    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken === undefined) {
      return <Redirect to="/login" />
    }

    const {searchInput} = this.state

    return (
      <div className="jobs-container">
        <Header />
        <div className="jobs-content">
          <div className="filter-sidebar">{this.renderFilterDetails()}</div>
          <div className="jobs-main-content">
            <div className="search-container">
              <input
                type="search"
                className="search-input"
                placeholder="Search"
                value={searchInput}
                onChange={this.onChangeSearchInput}
                onKeyDown={this.onKeyDownSearch}
              />
              <button
                type="button"
                data-testid="searchButton"
                className="search-button"
                onClick={this.onClickSearchButton}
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