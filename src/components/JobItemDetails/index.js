import {Redirect} from 'react-router-dom'
import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {IoLocation, IoBag} from 'react-icons/io5'
import {FaExternalLinkAlt, FaStar} from 'react-icons/fa'
import Header from '../Header'
import './index.css'

const apiStatusCons = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  inProgress: 'IN_PROGRESS',
  failure: 'FAILURE',
}

class JobItemDetails extends Component {
  state = {jobDetails: {}, similarJobs: [], apiStatus: apiStatusCons.initial}

  componentDidMount() {
    this.getJobItemDetails()
  }

  getJobItemDetails = async () => {
    this.setState({apiStatus: apiStatusCons.inProgress})

    const {match} = this.props
    const {params} = match
    const {id} = params

    console.log(id)

    const jwtToken = Cookies.get('jwt_token')

    const url = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)

    if (response.ok) {
      const data = await response.json()
      const jobDetails = data.job_details
      const similarJobs = data.similar_jobs

      const {skills} = jobDetails
      const updatedSkills = skills.map(each => ({
        imageUrl: each.image_url,
        name: each.name,
      }))

      const lifeAtCompany = jobDetails.life_at_company
      const updatedLifeAtCompany = {
        description: lifeAtCompany.description,
        imageUrl: lifeAtCompany.image_url,
      }

      const updatedJobDetails = {
        companyLogoUrl: jobDetails.company_logo_url,
        companyWebsiteUrl: jobDetails.company_website_url,
        employmentType: jobDetails.employment_type,
        jobDescription: jobDetails.job_description,
        skills: updatedSkills,
        lifeAtCompany: updatedLifeAtCompany,
        location: jobDetails.location,
        packagePerAnnum: jobDetails.package_per_annum,
        rating: jobDetails.rating,
        title: jobDetails.title,
      }

      const updatedSimilarJobs = similarJobs.map(each => ({
        companyLogoUrl: each.company_logo_url,
        employmentType: each.employment_type,
        id: each.id,
        jobDescription: each.job_description,
        location: each.location,
        rating: each.rating,
        title: each.title,
      }))

      console.log(updatedJobDetails)
      console.log(updatedSimilarJobs)
      this.setState({
        jobDetails: updatedJobDetails,
        similarJobs: updatedSimilarJobs,
        apiStatus: apiStatusCons.success,
      })
    } else {
      this.setState({apiStatus: apiStatusCons.failure})
    }
  }

  renderAll = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusCons.success:
        return this.renderJobItemDetailsSuccessView()
      case apiStatusCons.inProgress:
        return this.renderLoaderView()
      case apiStatusCons.failure:
        return this.renderJoItemDetailsFailureView()
      default:
        return null
    }
  }

  renderJobItemDetailsSuccessView = () => {
    const {jobDetails, similarJobs} = this.state
    return (
      <div className="success-view-container">
        <div className="success-view">
          <div className="job-item-header1">
            <img
              src={jobDetails.companyLogoUrl}
              alt="job details company logo"
              className="company-logo1"
            />
            <div className="comapany-name-rating1">
              <h1 className="comapany-name1">{jobDetails.title}</h1>
              <div className="rating-container1">
                <FaStar className="star-img1" />
                <p className="rating1">{jobDetails.rating}</p>
              </div>
            </div>
          </div>
          <div className="location-salary-container1">
            <div className="location-job-type1">
              <div className="location-container1">
                <IoLocation />
                <p className="location1">{jobDetails.location}</p>
              </div>
              <div className="job-type-container1">
                <IoBag />
                <p className="job-type1">{jobDetails.employmentType}</p>
              </div>
            </div>
            <p className="package1">{jobDetails.packagePerAnnum}</p>
          </div>
          <hr className="hr-line" />
          <div className="description-visit-now">
            <h1 className="description-header1">Description</h1>
            <a href={jobDetails.companyWebsiteUrl} className="visit-now-link">
              <p className="visit-now-name">Visit</p>
              <FaExternalLinkAlt className="visit-now-logo" />
            </a>
          </div>
          <p className="description1">{jobDetails.jobDescription}</p>
          <h1 className="skills-header">Skills</h1>
          <ul className="sills-container">
            {jobDetails.skills.map(each => (
              <li className="skills-item" key={each.name}>
                <img
                  src={each.imageUrl}
                  alt={each.name}
                  className="skills-img"
                />
                <p className="skills-name">{each.name}</p>
              </li>
            ))}
          </ul>
          <h1 className="skills-header">Life at Company</h1>
          <div className="life-at-company-container">
            <p className="lifeAtCompany-description">
              {jobDetails.lifeAtCompany.description}
            </p>
            <img
              src={jobDetails.lifeAtCompany.imageUrl}
              alt="life at company"
              className="life-at-company-img"
            />
          </div>
        </div>
        <h1 className="similar-jobs-heading">Similar Jobs</h1>
        <ul className="similar-jobs-container">
          {similarJobs.map(each => (
            <li className="similar-job-item" key={each.id}>
              <div className="similar-job-item-header">
                <img
                  src={each.companyLogoUrl}
                  alt="similar job company logo"
                  className="similar-jcompany-logo"
                />
                <div className="similar-comapany-name-rating">
                  <h2 className="similar-comapany-name">{each.title}</h2>
                  <div className="similar-rating-container">
                    <FaStar className="similar-star-img" />
                    <p className="similar-rating">{each.rating}</p>
                  </div>
                </div>
              </div>
              <h1 className="similar-job-header">Description</h1>
              <p className="similar-job-description">{each.jobDescription}</p>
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
            </li>
          ))}
        </ul>
      </div>
    )
  }

  renderJoItemDetailsFailureView = () => (
    <div className="jobs-item-failure-container">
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
        onClick={this.getJobItemDetails}
      >
        Retry
      </button>
    </div>
  )

  renderLoaderView = () => (
    <div className="loader-container1" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  render() {
    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken === undefined) {
      return <Redirect to="/login" />
    }
    return (
      <div className="job-item-details-container">
        <Header />
        {this.renderAll()}
      </div>
    )
  }
}

export default JobItemDetails
