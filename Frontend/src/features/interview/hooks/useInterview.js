import {
    getAllInterviewReports,
    generateInterviewReport,
    getInterviewReportById,
    generateResumePdf,
    deleteInterviewReport
} from "../services/interview.api"
import { useContext, useEffect } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"

export const useInterview = () => {
    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const {
        loading,
        setLoading,
        generating,
        setGenerating,
        report,
        setReport,
        reports,
        setReports
    } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setGenerating(true)
        try {
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(response.interviewReport)
            setReports((prev) => [response.interviewReport, ...prev.filter((r) => r._id !== response.interviewReport._id)])
            return { success: true, interviewReport: response.interviewReport }
        } catch (error) {
            console.error(error)
            const message = error.response?.data?.message || "Failed to generate interview report."
            return { success: false, message }
        } finally {
            setGenerating(false)
        }
    }

    const getReportById = async (id) => {
        setLoading(true)
        try {
            const response = await getInterviewReportById(id)
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (error) {
            console.error(error)
            setReport(null)
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReports = async () => {
        setLoading(true)
        try {
            const response = await getAllInterviewReports()
            const list = response?.interviewReports || []
            setReports(list)
            return list
        } catch (error) {
            console.error(error)
            return []
        } finally {
            setLoading(false)
        }
    }

    const deleteReport = async (id) => {
        try {
            await deleteInterviewReport(id)
            setReports((prev) => prev.filter((r) => r._id !== id))
            if (report?._id === id) {
                setReport(null)
            }
            return { success: true }
        } catch (error) {
            console.error(error)
            const message = error.response?.data?.message || "Failed to delete interview report."
            return { success: false, message }
        }
    }

    const getResumePdf = async (interviewReportId) => {
        setLoading(true)
        try {
            const response = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([response], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
            return { success: true }
        } catch (error) {
            console.error(error)
            const message = error.response?.data?.message || "Failed to download resume PDF."
            return { success: false, message }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [interviewId])

    return {
        loading,
        generating,
        report,
        reports,
        generateReport,
        getReportById,
        getReports,
        deleteReport,
        getResumePdf
    }
}
