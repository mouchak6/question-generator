import React, { useEffect, useState, useRef } from "react"
import "../style/home.scss"
import { useInterview } from "../hooks/useInterview.js"
import { useAuth } from "../../auth/hooks/useAuth.js"
import { useToast } from "../../../components/toast.context.jsx"
import { useNavigate } from "react-router"

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

const GENERATION_STEPS = [
    "Reading your resume",
    "Analyzing job description",
    "Generating tailored questions",
    "Building your preparation roadmap"
]

const Home = () => {
    const { loading, generating, generateReport, reports, deleteReport } = useInterview()
    const { user, handleLogout } = useAuth()
    const toast = useToast()

    const [jobDescription, setJobDescription] = useState("")
    const [selfDescription, setSelfDescription] = useState("")
    const [resumeFile, setResumeFile] = useState(null)
    const [isDragging, setIsDragging] = useState(false)
    const [error, setError] = useState("")
    const [searchQuery, setSearchQuery] = useState("")
    const [confirmDeleteId, setConfirmDeleteId] = useState(null)
    const [deletingId, setDeletingId] = useState(null)
    const [activeStep, setActiveStep] = useState(0)
    const resumeInputRef = useRef(null)

    const navigate = useNavigate()

    useEffect(() => {
        if (!generating) {
            setActiveStep(0)
            return
        }

        const interval = window.setInterval(() => {
            setActiveStep((prev) =>
                prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev
            )
        }, 4000)

        return () => window.clearInterval(interval)
    }, [generating])

    const onLogoutClick = async () => {
        await handleLogout()
        toast.info("Logged out successfully.")
        navigate("/login")
    }

    const validateAndSetFile = (file) => {
        if (!file) return

        const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
        if (!isPdf) {
            const msg = "Only PDF files are supported."
            setError(msg)
            toast.error(msg)
            return
        }

        if (file.size > MAX_FILE_SIZE_BYTES) {
            const msg = "Resume PDF must be 5MB or smaller."
            setError(msg)
            toast.error(msg)
            return
        }

        setError("")
        setResumeFile(file)
        toast.success(`Selected ${file.name}`)
    }

    const handleFileChange = (e) => {
        const file = e.target.files?.[0]
        validateAndSetFile(file)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        const file = e.dataTransfer?.files?.[0]
        validateAndSetFile(file)
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleRemoveFile = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setResumeFile(null)
        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
        }
    }

    const handleGenerateReport = async () => {
        setError("")

        if (!jobDescription.trim()) {
            setError("Please paste the target job description.")
            return
        }

        if (!resumeFile && !selfDescription.trim()) {
            setError("Please upload a resume PDF or enter a self-description.")
            return
        }

        const result = await generateReport({
            jobDescription: jobDescription.trim(),
            selfDescription: selfDescription.trim(),
            resumeFile
        })

        if (result.success && result.interviewReport?._id) {
            toast.success("Interview strategy generated!")
            navigate(`/interview/${result.interviewReport._id}`)
        } else {
            const msg = result.message || "Failed to generate interview plan. Please try again."
            setError(msg)
            toast.error(msg)
        }
    }

    const handleConfirmDelete = async (e, id) => {
        e.stopPropagation()
        setDeletingId(id)
        try {
            const result = await deleteReport(id)
            if (result.success) {
                toast.success("Interview plan deleted.")
            } else {
                toast.error(result.message)
            }
        } finally {
            setDeletingId(null)
            setConfirmDeleteId(null)
        }
    }

    const filteredReports = reports.filter((item) => {
        if (!searchQuery.trim()) return true
        return (item.title || "Untitled Position")
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase())
    })

    if (generating) {
        return (
            <main className="loading-screen generating-screen">
                <div className="generating-card">
                    <div className="spinner" aria-hidden="true" />
                    <h1>Building your interview plan...</h1>
                    <p className="loading-screen__hint">
                        This usually takes 15–30 seconds. Please keep this tab open.
                    </p>
                    <ul className="gen-steps">
                        {GENERATION_STEPS.map((label, idx) => {
                            const status = idx < activeStep ? "done" : idx === activeStep ? "active" : "pending"
                            return (
                                <li key={label} className={`gen-step gen-step--${status}`}>
                                    <span className="gen-step__icon" aria-hidden="true">
                                        {status === "done" ? "✓" : status === "active" ? "●" : "○"}
                                    </span>
                                    <span>{label}</span>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            </main>
        )
    }

    if (loading && reports.length === 0) {
        return (
            <main className="loading-screen">
                <div className="spinner" aria-hidden="true" />
                <h1>Loading your workspace...</h1>
            </main>
        )
    }

    return (
        <div className="home-page">
            {/* Top Bar */}
            <nav className="home-topbar">
                <span className="home-topbar__brand">
                    Interview <span className="highlight">AI</span>
                </span>
                <div className="home-topbar__actions">
                    {user?.username && (
                        <span className="home-topbar__user">
                            {user.avatar && (
                                <img
                                    src={user.avatar}
                                    alt={user.username}
                                    className="home-topbar__avatar"
                                    referrerPolicy="no-referrer"
                                />
                            )}
                            <span className="home-topbar__username">Hi, {user.username}</span>
                        </span>
                    )}
                    <button type="button" className="home-topbar__logout" onClick={onLogoutClick}>
                        Log out
                    </button>
                </div>
            </nav>

            {/* Page Header */}
            <header className="page-header">
                <h1>Create Your Custom <span className="highlight">Interview Plan</span></h1>
                <p>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
            </header>

            {/* Main Card */}
            <div className="interview-card">
                <div className="interview-card__body">
                    {/* Left Panel - Job Description */}
                    <div className="panel panel--left">
                        <div className="panel__header">
                            <span className="panel__icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className="badge badge--required">Required</span>
                        </div>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => { setJobDescription(e.target.value) }}
                            className="panel__textarea"
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                            maxLength={5000}
                        />
                        <div className="char-counter">{jobDescription.length} / 5000 chars</div>
                    </div>

                    {/* Vertical Divider */}
                    <div className="panel-divider" />

                    {/* Right Panel - Profile */}
                    <div className="panel panel--right">
                        <div className="panel__header">
                            <span className="panel__icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                            </span>
                            <h2>Your Profile</h2>
                        </div>

                        {/* Upload Resume */}
                        <div className="upload-section">
                            <label className="section-label">
                                Upload Resume
                                <span className="badge badge--best">Best Results</span>
                            </label>
                            <label
                                className={`dropzone ${isDragging ? "dropzone--active" : ""} ${resumeFile ? "dropzone--selected" : ""}`}
                                htmlFor="resume"
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                <span className="dropzone__icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
                                </span>
                                {resumeFile ? (
                                    <>
                                        <p className="dropzone__title">{resumeFile.name}</p>
                                        <p className="dropzone__subtitle">
                                            {(resumeFile.size / 1024).toFixed(1)} KB &bull; PDF selected
                                        </p>
                                        <button type="button" className="dropzone__remove" onClick={handleRemoveFile}>
                                            Remove file
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <p className="dropzone__title">Click to upload or drag &amp; drop</p>
                                        <p className="dropzone__subtitle">PDF only (Max 5MB)</p>
                                    </>
                                )}
                                <input
                                    ref={resumeInputRef}
                                    hidden
                                    type="file"
                                    id="resume"
                                    name="resume"
                                    accept=".pdf,application/pdf"
                                    onChange={handleFileChange}
                                />
                            </label>
                        </div>

                        {/* OR Divider */}
                        <div className="or-divider"><span>OR</span></div>

                        {/* Quick Self-Description */}
                        <div className="self-description">
                            <label className="section-label" htmlFor="selfDescription">Quick Self-Description</label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => { setSelfDescription(e.target.value) }}
                                id="selfDescription"
                                name="selfDescription"
                                className="panel__textarea panel__textarea--short"
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                            />
                        </div>

                        {/* Info Box */}
                        <div className="info-box">
                            <span className="info-box__icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" /></svg>
                            </span>
                            <p>Either a <strong>Resume PDF</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.</p>
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="form-error" role="alert">
                        {error}
                    </div>
                )}

                {/* Card Footer */}
                <div className="interview-card__footer">
                    <span className="footer-info">AI-Powered Strategy Generation &bull; Approx 30s</span>
                    <button
                        type="button"
                        onClick={handleGenerateReport}
                        className="generate-btn"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>
                        Generate My Interview Strategy
                    </button>
                </div>
            </div>

            {/* Recent Reports List */}
            {reports.length > 0 && (
                <section className="recent-reports">
                    <div className="recent-reports__header">
                        <h2>My Recent Interview Plans</h2>
                        <div className="reports-search">
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by role title..."
                                aria-label="Search recent interview plans"
                            />
                        </div>
                    </div>

                    {filteredReports.length === 0 ? (
                        <p className="reports-empty">
                            No interview plans match "{searchQuery}".
                        </p>
                    ) : (
                        <ul className="reports-list">
                            {filteredReports.map((item) => {
                                const isConfirming = confirmDeleteId === item._id
                                const isDeleting = deletingId === item._id
                                return (
                                    <li
                                        key={item._id}
                                        className="report-item"
                                        onClick={() => navigate(`/interview/${item._id}`)}
                                    >
                                        <div className="report-item__top">
                                            <h3>{item.title || "Untitled Position"}</h3>
                                            {isConfirming ? (
                                                <div
                                                    className="report-item__confirm"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <button
                                                        type="button"
                                                        className="confirm-delete-btn"
                                                        disabled={isDeleting}
                                                        onClick={(e) => handleConfirmDelete(e, item._id)}
                                                    >
                                                        {isDeleting ? "..." : "Delete"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="cancel-delete-btn"
                                                        disabled={isDeleting}
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            setConfirmDeleteId(null)
                                                        }}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="report-item__delete"
                                                    title="Delete plan"
                                                    aria-label={`Delete ${item.title || "interview plan"}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        setConfirmDeleteId(item._id)
                                                    }}
                                                >
                                                    &times;
                                                </button>
                                            )}
                                        </div>
                                        <p className="report-meta">
                                            Generated on {new Date(item.createdAt).toLocaleDateString()}
                                        </p>
                                        <p className={`match-score ${item.matchScore >= 80 ? "score--high" : item.matchScore >= 60 ? "score--mid" : "score--low"}`}>
                                            Match Score: {item.matchScore}%
                                        </p>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </section>
            )}

            {/* Page Footer */}
            <footer className="page-footer">
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
                <a href="#">Help Center</a>
            </footer>
        </div>
    )
}

export default Home
